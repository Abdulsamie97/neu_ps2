/** Prüft die leak-Alternative mit echten C- und VeriFast-Aufrufen, einschließlich Gegenproben. */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { EmptyFileSystem, URI } from 'langium';
import { expect, test } from 'vitest';
import { createPseudo2Services, generateDirectCProgram, isProgram } from 'pseudo2-language';
import { resolveCCompiler, runCSource } from '../../src/execution/c-runner.js';
import { runVeriFast } from '../../src/execution/verifast.js';

const root = path.resolve(import.meta.dirname, '../../../..');
const verifastExe = path.join(root, 'verifast-26.01/bin/verifast.exe');
const source = readFileSync(path.join(root, 'examples/verifast/valid_stack_leak.pseudo2'), 'utf8');

async function generate(text: string, runtime: 'contracts' | 'implementation' = 'contracts') {
  const services = createPseudo2Services(EmptyFileSystem);
  const document = services.shared.workspace.LangiumDocumentFactory.fromString(text, URI.parse('memory:/native-structs.pseudo2'));
  await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
  expect(document.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
  if (!isProgram(document.parseResult.value)) throw Error('Programm erwartet.');
  return generateDirectCProgram(document.parseResult.value, { runtime });
}

async function verify(text: string, runtime: 'contracts' | 'implementation' = 'contracts') {
  const directory = mkdtempSync(path.join(tmpdir(), 'pseudo2-native-structs-'));
  if (path.dirname(path.resolve(directory)) !== path.resolve(tmpdir()) || !path.basename(directory).startsWith('pseudo2-native-structs-')) {
    throw Error('Ungültiger temporärer Testpfad.');
  }
  try {
    const file = path.join(directory, 'stack.c');
    writeFileSync(file, await generate(text, runtime));
    return await runVeriFast({ verifastExe, file, compileOnly: true });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test.skipIf(!existsSync(verifastExe)).each(['contracts', 'implementation'] as const)('verifiziert die leak-Alternative im Modus %s', async runtime => {
  const result = await verify(source, runtime);
  expect(result.ok, result.stdout || result.stderr).toBe(true);
}, 30_000);

test.skipIf(!resolveCCompiler())('führt den Stack als natives C ohne free aus', async () => {
  const code = await generate(source, 'implementation');
  expect(code).not.toMatch(/\bfree\s*\(/);
  const result = await runCSource(code, 'stack-leak.c');
  expect(result.ok, result.stderr).toBe(true);
  expect(result.stdout.trim().replaceAll('\r\n', '\n')).toBe('30\n20\n10');
}, 30_000);

test.skipIf(!existsSync(verifastExe)).each([
  ['fehlendes leak in pop', source.replace('//@ leak "ps2_owned_Node(h, value, next)"', '//@ assert true')],
  ['fehlendes leak in dispose', source.replace('//@ leak "ps2_owned_Stack(s, 0)"', '//@ assert true')],
  ['fehlendes dispose', source.slice(0, source.indexOf('// Diese Variante')) +
    source.slice(source.indexOf('var stack =')).replace('dispose(stack)\n', '')]
])('beanstandet %s weiterhin als Leak', async (_name, text) => {
  const result = await verify(text);
  expect(result.ok).toBe(false);
  expect(result.stdout || result.stderr).toContain('leaks heap chunks');
}, 30_000);

test.skipIf(!existsSync(verifastExe)).each([
  ['über eine Funktion', `struct Box { num value }
//@ requires "ps2_owned_Box(p, ?value)"
//@ ensures "true"
func discard(p)
    //@ leak "ps2_owned_Box(p, value)"
var item = new Box
item.value = 7
//@ close "ps2_owned_Box(item, 7)"
discard(item)`],
  ['direkt', `struct Box { num value }
var item = new Box
item.value = 7
//@ close "ps2_owned_Box(item, 7)"
//@ leak "ps2_owned_Box(item, 7)"`]
])('verifiziert explizites leak im Hauptprogramm %s ohne zusätzliches free', async (_name, text) => {
  expect(await generate(text)).not.toMatch(/\bfree\s*\(/);
  const result = await verify(text);
  expect(result.ok, result.stdout || result.stderr).toBe(true);
}, 30_000);

test.skipIf(!existsSync(verifastExe)).each([
  ['falsches Ergebnis', source.replace('assert r3 == 30', 'assert r3 == 31')],
  ['Benutzung nach dispose', source.replace('dispose(stack)\n', 'dispose(stack)\npush(stack, 40)\n')],
  ['dispose bei gefülltem Stack', source.replace('var r3 = pop(stack)', 'dispose(stack)\nvar r3 = pop(stack)')],
  ['nicht initialisiertes Feld', source.replace('    n.next = null\n', '')]
])('weist %s trotz leak zurück', async (_name, text) => {
  const result = await verify(text);
  expect(result.ok, result.stdout || result.stderr).toBe(false);
}, 30_000);

test.skipIf(!existsSync(verifastExe))('erhält die Rechte an verbleibenden Knoten über weitere push/pop-Aufrufe', async () => {
  const result = await verify(source.replace('var r3 = pop(stack)',
    'var r3 = pop(stack)\npush(stack, 40)\nvar extra = pop(stack)\n//@ assert extra == 40'));
  expect(result.ok, result.stdout || result.stderr).toBe(true);
}, 30_000);

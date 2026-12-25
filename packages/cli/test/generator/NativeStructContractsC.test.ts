/** Prüft die leak-Alternative mit echten C- und VeriFast-Aufrufen, einschließlich Gegenproben. */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { EmptyFileSystem, URI } from 'langium';
import { expect, test } from 'vitest';
import { createPseudo2Services, directCFileName, generateDirectCProgram, isProgram } from 'pseudo2-language';
import { resolveCCompiler, runCSource } from '../../src/execution/c-runner.js';
import { runVeriFast } from '../../src/execution/verifast.js';

const root = path.resolve(import.meta.dirname, '../../../..');
const verifastExe = path.join(root, 'verifast-26.01/bin/verifast.exe');
const source = readFileSync(path.join(root, 'examples/verifast/valid_stack_leak.pseudo2'), 'utf8');
const compact = readFileSync(path.join(root, 'examples/verifast/valid_stack_compact.pseudo2'), 'utf8');
const globalCompact = readFileSync(path.join(root, 'examples/verifast/valid_stack_compact_global.pseudo2'), 'utf8');

test.skipIf(!existsSync(verifastExe)).each(['stack.c', 'stack.direct.c', 'stack-test.c', 'for.c', 'main.c', 'malloc.c'])('verifiziert globale Zeiger mit Modulinitialisierung: %s', async fileName => {
  const result = await verify(globalCompact, 'contracts', fileName);
  expect(result.ok, result.stdout || result.stderr).toBe(true);
}, 30_000);

test.skipIf(!existsSync(verifastExe))('trennt Modulnamen von gleichnamigen Pseudo2-Funktionen', async () => {
  const text = globalCompact.replace('push', 'ps2_module_stack').replaceAll('push(', 'ps2_module_stack(');
  const generated = await generateArtifact(text);
  expect(generated.fileName).toBe('ps2_module_stack.c');
  expect(generated.code).toContain('void ps2_module_stack_1(');
  const result = await verify(text);
  expect(result.ok, result.stdout || result.stderr).toBe(true);
}, 30_000);

test.skipIf(!existsSync(verifastExe))('versteckt keine zusätzlichen lokalen Allokationen in kompakten Verträgen', async () => {
  const result = await verify(compact.replace('    var n = createNode(k)', '    var unused = new List\n    var n = createNode(k)'));
  expect(result.ok).toBe(false);
  expect(result.stdout || result.stderr).toContain('leaks heap chunks');
}, 30_000);

test.skipIf(!resolveCCompiler()).each([compact, globalCompact])('führt kompakte Verträge als natives C aus: %#', async text => {
  const result = await runCSource(await generate(text, 'implementation'), 'compact-stack.c');
  expect(result.ok, result.stderr).toBe(true);
  expect(result.stdout.trim().replaceAll('\r\n', '\n')).toBe('30\n20\n10');
}, 30_000);

async function generateArtifact(text: string, runtime: 'contracts' | 'implementation' = 'contracts', moduleName = 'stack.c') {
  const services = createPseudo2Services(EmptyFileSystem);
  const document = services.shared.workspace.LangiumDocumentFactory.fromString(text, URI.parse('memory:/native-structs.pseudo2'));
  await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
  expect(document.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
  if (!isProgram(document.parseResult.value)) throw Error('Programm erwartet.');
  const fileName = directCFileName(document.parseResult.value, moduleName);
  return { fileName, code: generateDirectCProgram(document.parseResult.value, { runtime, moduleName: fileName }) };
}

async function generate(text: string, runtime: 'contracts' | 'implementation' = 'contracts') {
  return (await generateArtifact(text, runtime)).code;
}

async function verify(text: string, runtime: 'contracts' | 'implementation' = 'contracts', fileName = 'stack.c') {
  const directory = mkdtempSync(path.join(tmpdir(), 'pseudo2-native-structs-'));
  if (path.dirname(path.resolve(directory)) !== path.resolve(tmpdir()) || !path.basename(directory).startsWith('pseudo2-native-structs-')) {
    throw Error('Ungültiger temporärer Testpfad.');
  }
  try {
    const generated = await generateArtifact(text, runtime, fileName);
    const file = path.join(directory, generated.fileName);
    writeFileSync(file, generated.code);
    return await runVeriFast({ verifastExe, file, compileOnly: true });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test.skipIf(!existsSync(verifastExe)).each(['contracts', 'implementation'] as const)('verifiziert die leak-Alternative im Modus %s', async runtime => {
  const result = await verify(source, runtime);
  expect(result.ok, result.stdout || result.stderr).toBe(true);
}, 30_000);

test.skipIf(!existsSync(verifastExe)).each(['contracts', 'implementation'] as const)('verifiziert kompakte Stackverträge im Modus %s', async runtime => {
  const result = await verify(compact, runtime);
  expect(result.ok, result.stdout || result.stderr).toBe(true);
}, 30_000);

test.skipIf(!existsSync(verifastExe)).each([
  ['falscher Feldwert', compact.replace('vnhead.key=k', 'vnhead.key=k+1')],
  ['falscher Rückgabewert', compact.replace('result=vovalue', 'result=vovalue+1')],
  ['fehlender Allokationsblock', compact.replace('vohead=new_List && ', '')],
  ['falsche Stackreihenfolge', compact.replace('r3 == 30', 'r3 == 31')],
  ['falscher globaler Folgezustand', globalCompact.replace('S=next && result=value', 'S=head && result=value')]
])('weist kompakte Gegenprobe %s zurück', async (_name, text) => {
  const result = await verify(text);
  expect(result.ok, result.stdout || result.stderr).toBe(false);
}, 30_000);

test.skipIf(!existsSync(verifastExe))('verwendet logische Namen in Beweisannotationen des Rumpfs', async () => {
  const result = await verify(compact.replace('    var h = s.head', '    @assert vohead.key == vovalue\n    var h = s.head'));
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

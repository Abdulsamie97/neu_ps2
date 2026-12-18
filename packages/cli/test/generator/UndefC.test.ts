/** Prüft undef und Arrayparameter mit dem C-Compiler und VeriFast. */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { EmptyFileSystem, URI } from 'langium';
import { expect, test } from 'vitest';
import { createPseudo2Services, generateProgram, generateCProgram, generateDirectCProgram, isProgram } from 'pseudo2-language';
import { resolveCCompiler, runCSource } from '../../src/execution/c-runner.js';
import { runVeriFast } from '../../src/execution/verifast.js';

const root = path.resolve(import.meta.dirname, '../../../..');
const verifastExe = path.join(root, 'verifast-26.01/bin/verifast.exe');
const compiler = resolveCCompiler();

async function parse(source: string) {
  const services = createPseudo2Services(EmptyFileSystem);
  const document = services.shared.workspace.LangiumDocumentFactory.fromString(source, URI.parse('memory:/undef-c.pseudo2'));
  await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
  expect(document.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
  const model = document.parseResult.value;
  if (!isProgram(model)) throw new Error('Das Dokument muss ein Pseudo2-Programm enthalten.');
  return model;
}

test.skipIf(!compiler)('Runtime-C und JavaScript erhalten undef bei Berechnungen und Zuweisungen', async () => {
  const model = await parse(`var a = undef as num
print a
print -a
print a / 2
print a++
print ++a
a = 5
a /= 0
print a
print 5 / 0
print 0 / 0
print 5 mod 0
print (5 / 0) + 2
print (5 / 0) == undef
var text = undef as string
print text
text = "ok"
print text
var values = [undef as num]
print values[1] == undef
values = [7]
print values[1]
func size(A[1..n])
    return n
print size(values)`);
  const output: string[] = [];
  runInNewContext(generateProgram(model), { console: { log: (value: unknown) => output.push(String(value)) } });
  const expected = [...Array(10).fill('undef'), 'true', 'undef', 'ok', 'true', '7', '1'].join('\n');
  expect(output.join('\n')).toBe(expected);
  const result = await runCSource(generateCProgram(model, undefined, { runtime: 'implementation' }), 'undef-runtime.c');
  expect(result.ok, JSON.stringify(result)).toBe(true);
  expect(result.stdout.trim().replaceAll('\r\n', '\n')).toBe(expected);
}, 60_000);

test.skipIf(!compiler)('Runtime-C weist dynamisch entstandene leere Arrayargumente vor dem Funktionsrumpf ab', async () => {
  const model = await parse(`func empty(size)
    var A[size] = 0
    return A
func size(A[1..n])
    print n
var A = empty(0)
size(A)`);
  const result = await runCSource(generateCProgram(model, undefined, { runtime: 'implementation' }), 'empty-array-parameter.c');
  expect(result.stage).toBe('run');
  expect(result.ok).toBe(false);
  expect(result.stdout).toBe('');
  expect(result.stderr).toContain('mindestens ein Element');
}, 60_000);

test.skipIf(!compiler)('der verknüpfte Stack läuft in beiden C-Varianten', async () => {
  const model = await parse(readFileSync(path.join(root, 'docs/sprachmodell/stack.pseudo2'), 'utf8'));
  for (const [mode, code] of [
    ['direct', generateDirectCProgram(model, { runtime: 'implementation' })],
    ['runtime', generateCProgram(model, undefined, { runtime: 'implementation' })]
  ]) {
    const result = await runCSource(code, `stack-${mode}.c`);
    expect(result.ok, JSON.stringify(result)).toBe(true);
    expect(result.stdout.trim().replaceAll('\r\n', '\n')).toBe('9\n5\ntrue');
  }
}, 60_000);

test.skipIf(!compiler)('Runtime-C initialisiert auch verschachtelte Arrayfelder mit genau einem Element', async () => {
  const model = await parse(`struct Box { num[] numbers bool[] flags string[][] labels Box[] children }
var a = new Box
var b = new Box
print a.numbers[1] == undef
print a.flags[1] == undef
print a.labels[1][1] == undef
print a.children[1] == null
a.numbers[1] = 7
print a.numbers[1]
print b.numbers[1] == undef
func size(A[1..n]) { return n }
print size(a.numbers)
print size(a.labels)`);
  const result = await runCSource(generateCProgram(model, undefined, { runtime: 'implementation' }), 'array-field-defaults.c');
  expect(result.ok, JSON.stringify(result)).toBe(true);
  expect(result.stdout.trim().replaceAll('\r\n', '\n')).toBe('true\ntrue\ntrue\ntrue\n7\ntrue\n1\n1');
}, 60_000);

test.skipIf(!compiler)('C-Direkt ersetzt fehlende Arrayfeld-Anfangswerte nicht durch leere Arrays oder Zahlen', async () => {
  const model = await parse('struct Box { num[] data }\nvar b = new Box\nprint b.data[1]');
  const result = await runCSource(generateDirectCProgram(model, { runtime: 'implementation' }), 'array-field-direct.c');
  expect(result.stage).toBe('run');
  expect(result.ok).toBe(false);
  expect(result.stderr).toContain('optionales Wertmodell');
}, 60_000);

test.skipIf(!compiler).each([0, -1, 1.5])('beide C-Varianten lehnen ungültige dynamische Arraygrößen ab: %s', async size => {
  const model = await parse(`var size = ${size === 1.5 ? '3 / 2' : size}\nvar a[size] = 0`);
  for (const [mode, code] of [
    ['runtime', generateCProgram(model, undefined, { runtime: 'implementation' })],
    ['direct', generateDirectCProgram(model, { runtime: 'implementation' })]
  ]) {
    const result = await runCSource(code, `array-size-${mode}.c`);
    expect(result.stage, JSON.stringify(result)).toBe('run');
    expect(result.ok).toBe(false);
    expect(result.stderr).toMatch(/mindestens ein Element|positive Ganzzahl/);
  }
}, 60_000);

test.skipIf(!compiler)('C-Direkt meldet fehlende undef-Unterstützung statt ungültiger Zahlen', async () => {
  const model = await parse('var divisor = 0\nprint 5 / divisor');
  const result = await runCSource(generateDirectCProgram(model, { runtime: 'implementation' }), 'undef-direct.c');
  expect(result.stage).toBe('run');
  expect(result.ok).toBe(false);
  expect(result.stderr).toContain('undef braucht ein optionales Wertmodell');
}, 60_000);

test('VeriFast prüft undef-Ergebnisse, nichtleere Arrayparameter und den separaten Heap-Referenzbeweis', async () => {
  const destination = mkdtempSync(path.join(tmpdir(), 'pseudo2-undef-proofs-'));
  try {
    const undef = await parse(`@ensures result == undef
func invalidNumber()
    return 5 / 0
@ensures result == undef
func unsetNumber()
    return undef as num`);
    const undefFile = path.join(destination, 'undef.c');
    writeFileSync(undefFile, generateCProgram(undef));
    const undefResult = await runVeriFast({ verifastExe, file: undefFile, compileOnly: true });
    expect(undefResult.ok, undefResult.stdout || undefResult.stderr).toBe(true);

    const array = await parse(`@requires A[1] == 7
@ensures result == 7
func first(A[1..n])
    @assert n >= 1
    return A[1]
var A = [7]
print first(A)`);
    for (const [mode, code] of [
      ['direct', generateDirectCProgram(array)],
      ['runtime', generateCProgram(array, undefined, { moduleName: 'runtime' })]
    ]) {
      const file = path.join(destination, `${mode}.c`);
      writeFileSync(file, code);
      const result = await runVeriFast({ verifastExe, file, compileOnly: true });
      expect(result.ok, `${mode}: ${result.stdout || result.stderr}`).toBe(true);
    }
    const reference = await runVeriFast({ verifastExe, file: path.join(root, 'docs/sprachmodell/stack_heap.c'), compileOnly: true });
    expect(reference.ok, reference.stdout || reference.stderr).toBe(true);
  } finally {
    rmSync(destination, { recursive: true, force: true });
  }
}, 120_000);

test('auch ältere VeriFast-Annotationen verwechseln Struct-null nicht mit undef', async () => {
  const destination = mkdtempSync(path.join(tmpdir(), 'pseudo2-struct-null-proofs-'));
  try {
    for (const [condition, valid] of [
      ['result.key == undef && result.next == null', true],
      ['result.next == undefined', false],
      ['result.next != undefined', true]
    ] as const) {
      const model = await parse(`struct Node
    num key
    Node next
@ensures ${condition}
func create()
    return new Node`);
      for (const [mode, code] of [
        ['direct', generateDirectCProgram(model)],
        ['runtime', generateCProgram(model)]
      ]) {
        const file = path.join(destination, `${mode}.c`);
        writeFileSync(file, code);
        const result = await runVeriFast({ verifastExe, file, compileOnly: true });
        expect(result.ok, `${mode}: ${condition}: ${result.stdout || result.stderr}`).toBe(valid);
      }
    }
  } finally {
    rmSync(destination, { recursive: true, force: true });
  }
}, 120_000);

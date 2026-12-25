/** Prüft echte C-Ausführung und die Grenzen des vorhandenen VeriFast-Zahlenmodells. */
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { EmptyFileSystem, URI } from 'langium';
import { expect, test } from 'vitest';
import { createPseudo2Services, generateCProgram, generateDirectCProgram, isProgram } from 'pseudo2-language';
import { runCSource, resolveCCompiler } from '../../src/execution/c-runner.js';
import { runVeriFast } from '../../src/execution/verifast.js';

async function program(source: string) {
  const services = createPseudo2Services(EmptyFileSystem);
  const document = services.shared.workspace.LangiumDocumentFactory.fromString(source, URI.parse('memory:/limits.pseudo2'));
  await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
  expect(document.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
  const model = document.parseResult.value;
  if (!isProgram(model)) throw Error('Programm erwartet.');
  return model;
}

test.skipIf(!resolveCCompiler())('führt endliche Grenzen und Overflow in Runtime-C korrekt aus', async () => {
  const source = `struct Box { num value }
func twice(value) { return value * 2 }
var high = MAX_Number
var low = Min_Number
var box = new Box
box.value = low
var values[2] = high
values[2] = box.value
print high > 0
print low < 0
print high + low == 0
print high + 1 == high
print values[1] == MAX_Number
print values[2] == Min_Number
print twice(high)
print high + high
print low * 2
print high - low
print MAX_Number ^ 2
high *= 2
print high
print ${'9'.repeat(400)}
print ${'1' + '0'.repeat(308)} > 2147483648
print 2147483648
print -2147483648`;
  const result = await runCSource(generateCProgram(await program(source), undefined, { runtime: 'implementation' }), 'limits.c');
  expect(result.ok, result.stderr).toBe(true);
  expect(result.stdout.trim().replaceAll('\r\n', '\n')).toBe([
    ...Array(6).fill('true'), ...Array(7).fill('undef'), 'true', '2.14748e+09', '-2.14748e+09'
  ].join('\n'));
}, 30_000);

test.each(['print MAX_Number', 'print Min_Number', '@assert MAX_Number > 0\nprint 1'])('verhindert einen irreführenden VeriFast-Beweis: %s', async source => {
  const model = await program(source);
  expect(() => generateCProgram(model)).toThrow('Gleitkomma-/undef-Modell');
  for (const runtime of ['contracts', 'implementation'] as const) {
    expect(() => generateDirectCProgram(model, { runtime })).toThrow('Gleitkomma-/undef-Modell');
  }
});

test.each(['2147483648', '9'.repeat(400)])('verhindert stilles Abschneiden eines Literals: %s', async literal => {
  const model = await program(`print ${literal}`);
  expect(() => generateCProgram(model)).toThrow('Zahlenliteral');
  expect(() => generateDirectCProgram(model)).toThrow('Zahlenliteral');
});

test.skipIf(!resolveCCompiler())('erzeugt gültige C-Gleitkommaliterale in Exponentialschreibweise', async () => {
  const model = await program(`print ${'1' + '0'.repeat(308)} / 2 > 0`);
  const code = generateDirectCProgram(model, { runtime: 'implementation' });
  expect(code).not.toContain('1e+308.0');
  const result = await runCSource(code, 'large-double.c');
  expect(result.ok, result.stderr).toBe(true);
  expect(result.stdout.trim()).toBe('true');
}, 30_000);

const verifastExe = path.resolve('verifast-26.01/bin/verifast.exe');
test.skipIf(!resolveCCompiler()).each(['MAX_Number', 'Min_Number', '-2147483648', '1 / 2'])('prüft einen Arrayindex vor der C-int-Umwandlung: %s', async index => {
  for (const statement of [`print values[${index}]`, `values[${index}] = 3`]) {
    const model = await program(`var values = [1, 2]\n${statement}`);
    const result = await runCSource(generateCProgram(model, undefined, { runtime: 'implementation' }), 'invalid-index.c');
    expect(result.ok).toBe(false);
    expect(result.stderr).toContain('Arrayindex');
  }
}, 30_000);

test.skipIf(!resolveCCompiler())('verwendet für große Divisoren keinen int-Spezialhelfer', async () => {
  const source = `print 4294967296 / 2147483648 == 2
print ${'1' + '0'.repeat(308)} / ${'1' + '0'.repeat(308)} == 1
print 1 / ${'9'.repeat(400)}`;
  const code = generateCProgram(await program(source), undefined, { runtime: 'implementation' });
  expect(code).not.toContain('ps2_divide_by_');
  const result = await runCSource(code, 'large-divisors.c');
  expect(result.ok, result.stderr).toBe(true);
  expect(result.stdout.trim().replaceAll('\r\n', '\n')).toBe('true\ntrue\nundef');
}, 30_000);

test.skipIf(!existsSync(verifastExe))('erhält INT_MIN und VeriFasts native Overflow-Prüfung', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'pseudo2-number-vf-'));
  try {
    const file = path.join(directory, 'limits.c');
    for (const [source, expected] of [
      ['print -2147483648', true],
      ['var value = 2147483647\nvalue += 1\nprint value', false]
    ] as const) {
      await writeFile(file, generateDirectCProgram(await program(source)));
      const result = await runVeriFast({ verifastExe, file, timeoutMs: 20_000 });
      expect(result.ok, result.stdout + result.stderr).toBe(expected);
    }
  } finally {
    if (path.dirname(path.resolve(directory)) !== path.resolve(tmpdir()) || !path.basename(directory).startsWith('pseudo2-number-vf-')) throw Error('Ungültiger Testpfad.');
    await rm(directory, { recursive: true, force: true });
  }
}, 60_000);

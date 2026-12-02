/**
 * @file ConditionalC.test.ts
 * @brief Vergleicht native C-Ausfuehrung und VeriFast-Beweise fuer ?:.
 * @author Abdul
 */
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { EmptyFileSystem, URI } from 'langium';
import { describe, expect, test } from 'vitest';
import { createPseudo2Services, generateProgram, generateCProgram, generateDirectCProgram, type Program } from 'pseudo2-language';
import { resolveCCompiler, runCSource } from '../../src/execution/c-runner.js';
import { runVeriFast } from '../../src/execution/verifast.js';

const compiler = resolveCCompiler();
let documentNumber = 0;
const verifastExe = fileURLToPath(new URL('../../../../verifast-26.01/bin/verifast.exe', import.meta.url));
const cases = [
  `var count = 0
func condition()
    count += 1
    return true
var A = [7]
print condition() ? A[1] : A[99]
print false ? A[99] : 8
print count
var n = 0
print false ? n++ : 42
print n
print true ? ++n : 0
print n
print condition() ? n++ : 0
print n
print n > 0 ? n++ : n
print n
func readCount()
    return n
func combine(left, right)
    return left * 10 + right
print combine(true ? n++ : 0, readCount())
print combine(false ? n++ : 0, readCount())
print n`,
  `func select(flag, a, b)
    return flag ? a : b
print select(true, 3, 5)
print false ? 1 : true ? 2 : 3
print true ? "links" : "rechts"
var n = 0
while n < 2 ? true : false
    n += 1
print n`,
  `var A = [3, 5]
var B = [7, 9, 11]
var calls = 0
func condition()
    calls += 1
    return false
var selected = condition() ? A : B
selected[1] = 8
print selected[3]
print B[1]
print calls
func choose(flag, X[1..n], Y[1..m])
    return flag ? X : Y
var chosenArray = choose(true, A, B)
print chosenArray[2]`,
  `struct Edge
    num v
    Edge next
    value()
        return v
var edge = true ? new Edge : null as Edge
edge.v = 9
var alias = true ? edge : null
print alias.value()
var values = false ? [] : [7, 8]
print values[2]
var references = false ? [] : [edge]
print references[1].v`
];

/** Erstellt und validiert einen vom Language-Workspace unabhaengigen Test-AST. */
async function parse(source: string): Promise<Program> {
  const services = createPseudo2Services(EmptyFileSystem);
  const document = services.shared.workspace.LangiumDocumentFactory.fromString(source, URI.parse(`memory:/conditional-c-${documentNumber++}.pseudo2`));
  await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
  expect(document.diagnostics?.filter(item => item.severity === 1).map(item => item.message)).toEqual([]);
  return document.parseResult.value as Program;
}

/** Fuehrt das Referenz-JavaScript in einer zeitlich begrenzten VM aus. */
function execute(program: Program): string {
  const output: string[] = [];
  runInNewContext(generateProgram(program), { console: {
    log: (value: unknown) => output.push(`${String(value)}\n`),
    __ps2_write: (value: unknown, ending: string) => output.push(`${String(value)}${ending}`)
  } }, { timeout: 1_000 });
  return output.join('');
}

describe('Ternaerer Operator in beiden C-Generatoren', () => {
  test.skipIf(!compiler).each(cases)('kompiliert und behaelt JS-Ausgabe: %s', async source => {
    const model = await parse(source);
    const expected = execute(model);
    for (const [mode, code] of [
      ['direct', generateDirectCProgram(model, { runtime: 'implementation' })],
      ['runtime', generateCProgram(model, undefined, { runtime: 'implementation' })]
    ]) {
      const result = await runCSource(code, `conditional-${mode}.c`);
      expect(result.ok, `${mode}: ${JSON.stringify(result)}`).toBe(true);
      expect(result.stdout.replaceAll('\r\n', '\n'), mode).toBe(expected);
    }
  }, 60_000);

  test.skipIf(!existsSync(verifastExe))('verifiziert einen natuerlichen bedingten Vertrag in beiden C-Varianten', async () => {
    const source = `//@ requires a >= 0 &*& b >= 0
//@ ensures result == (a > b ? a : b)
func maximum(a, b)
    return a > b ? a : b
print maximum(2, 3)`;
    const model = await parse(source);
    const directory = await mkdtemp(join(tmpdir(), 'pseudo2-conditional-vf-'));
    try {
      for (const [mode, code] of [
        ['direct', generateDirectCProgram(model)], ['runtime', generateCProgram(model)]
      ]) {
        const file = join(directory, `conditional-${mode}.c`);
        await writeFile(file, code);
        const result = await runVeriFast({ verifastExe, file, timeoutMs: 20_000 });
        expect(result.ok, `${mode}: ${result.stdout}\n${result.stderr}`).toBe(true);
      }
    } finally {
      if (!resolve(directory).startsWith(resolve(tmpdir()) + sep)) throw new Error('Unsafe test cleanup');
      await rm(directory, { recursive: true, force: true });
    }
  }, 60_000);
});

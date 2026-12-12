import { runInNewContext } from 'node:vm';
import { EmptyFileSystem, URI } from 'langium';
import { expect, test } from 'vitest';
import { createPseudo2Services, generateProgram, generateCProgram, generateDirectCProgram, isProgram } from 'pseudo2-language';
import { resolveCCompiler, runCSource } from '../../src/execution/c-runner.js';

const compiler = resolveCCompiler();
const source = `print -2 ^ 2
print (-2) ^ 2
print 2 ^ 3 ^ 2
print (2 ^ 3) ^ 2
print 2 ^ -2
print 2 ^ -2 ^ 2
print -2 ^ -2
print 2 ^ (-2) ^ 2
print - -2 ^ 2
print 0 ^ 0 ^ 0
print 3 * -2 ^ 2
var x = 2
print ++x ^ 2
print x++ ^ 2
print - --x ^ 2
print x
print !3 < 4
print !3 == 4
print !!3 < 4
print !3 < 4 && false
print !-2 ^ 2 < 0
print !3 < 4 ? 1 : 2`;
const expected = '-4\n4\n512\n64\n0.25\n0.0625\n-0.25\n16\n4\n0\n-12\n9\n9\n-9\n3\nfalse\ntrue\ntrue\nfalse\nfalse\n2\n';

test.skipIf(!compiler)('beide C-Varianten erhalten Potenz- und Negationsbindung', async () => {
  const services = createPseudo2Services(EmptyFileSystem);
  const document = services.shared.workspace.LangiumDocumentFactory.fromString(source, URI.parse('memory:/power-c.pseudo2'));
  await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
  expect(document.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
  const model = document.parseResult.value;
  if (!isProgram(model)) throw new Error('Expected a Pseudo2 program.');
  const output: string[] = [];
  runInNewContext(generateProgram(model), { console: {
    log: (value: unknown) => output.push(`${String(value)}\n`),
    __ps2_write: (value: unknown, ending: string) => output.push(`${String(value)}${ending}`)
  } }, { timeout: 1000 });
  expect(output.join('')).toBe(expected);
  for (const [mode, code] of [
    ['direct', generateDirectCProgram(model, { runtime: 'implementation' })],
    ['runtime', generateCProgram(model, undefined, { runtime: 'implementation' })]
  ]) {
    const result = await runCSource(code, `power-${mode}.c`);
    expect(result.ok, `${mode}: ${JSON.stringify(result)}`).toBe(true);
    expect(result.stdout.replaceAll('\r\n', '\n'), mode).toBe(expected);
  }
}, 60_000);

/** Prüft ausführbare Bedingungen und echte VeriFast-Assertions beider C-Generatoren. */
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { EmptyFileSystem, URI } from 'langium';
import { expect, test } from 'vitest';
import { createPseudo2Services, generateCProgram, generateDirectCProgram, isProgram } from 'pseudo2-language';
import { runCSource, resolveCCompiler } from '../../src/execution/c-runner.js';
import { runVeriFast } from '../../src/execution/verifast.js';

const verifastExe = path.resolve('verifast-26.01/bin/verifast.exe');
const source = '@ensures result==7\nfunc seven() { return 7 }\nassert seven()==7\nprint 7';

async function generate(text: string, mode: 'direct' | 'runtime', implementation = false) {
  const services = createPseudo2Services(EmptyFileSystem);
  const document = services.shared.workspace.LangiumDocumentFactory.fromString(text, URI.parse('memory:/assert.pseudo2'));
  await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
  expect(document.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
  const program = document.parseResult.value;
  if (!isProgram(program)) throw Error('Programm erwartet.');
  const runtime = implementation ? 'implementation' : 'contracts';
  return mode === 'direct'
    ? generateDirectCProgram(program, { runtime })
    : generateCProgram(program, undefined, { runtime });
}

test.skipIf(!existsSync(verifastExe)).each(['direct', 'runtime'] as const)('verifiziert einen Aufruf im assert-Ausdruck mit %s', async mode => {
  const directory = await mkdtemp(path.join(tmpdir(), 'pseudo2-assert-vf-'));
  try {
    for (const correct of [true, false]) {
      const code = await generate(correct ? source : source.replace('assert seven()==7', 'assert seven()==8'), mode);
      expect(code).toMatch(/\/\/@ assert /);
      const file = path.join(directory, 'assert.c');
      await writeFile(file, code);
      const result = await runVeriFast({ verifastExe, file, timeoutMs: 20_000 });
      expect(result.ok, `${mode}: ${result.stdout}\n${result.stderr}`).toBe(correct);
    }
  } finally {
    if (path.dirname(path.resolve(directory)) !== path.resolve(tmpdir()) || !path.basename(directory).startsWith('pseudo2-assert-vf-')) throw Error('Ungültiger Testpfad.');
    await rm(directory, { recursive: true, force: true });
  }
}, 60_000);

test.skipIf(!resolveCCompiler()).each(['direct', 'runtime'] as const)('führt assert-Ausdrücke in %s nur einmal aus', async mode => {
  const text = `var calls = 0
func seven()
    calls += 1
    return 7
assert seven()==7
assert calls==1
assert true || seven()==0
assert false ? seven()==0 : true
var n = 0
assert ++n==1
assert n++==1
print calls
print n`;
  const result = await runCSource(await generate(text, mode, true), `assert-${mode}.c`);
  expect(result.ok, result.stderr).toBe(true);
  expect(result.stdout.trim().replaceAll('\r\n', '\n')).toBe('1\n2');
}, 30_000);

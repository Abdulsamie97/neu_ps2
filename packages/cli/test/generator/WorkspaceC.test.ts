/**
 * @file WorkspaceC.test.ts
 * @brief Prueft native C-Ausfuehrung und VeriFast fuer isolierte Workspace-Dateien.
 * @author Abdul
 */
import { existsSync } from 'node:fs';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EmptyFileSystem, URI } from 'langium';
import { expect, test } from 'vitest';
import { analyzeWorkspace, createPseudo2Services, generateCProgram, generateDirectCProgram, Pseudo2Workspace } from 'pseudo2-language';
import { resolveCCompiler, runCSource } from '../../src/execution/c-runner.js';
import { runVeriFast } from '../../src/execution/verifast.js';

const root = fileURLToPath(new URL('../../../..', import.meta.url));
const verifastExe = join(root, 'verifast-26.01', 'bin', 'verifast.exe');

test('both C variants execute and VeriFast verifies only the active file despite foreign collisions', async () => {
  const workspace = new Pseudo2Workspace('//@ requires 0 <= value &*& value < 100\n//@ ensures result == value + 1\nfunc next(value)\n    return value + 1\n//@ requires 0 <= value &*& value < 100\n//@ ensures result == (value + 1) * 2\nfunc twiceNext(value)\n    return next(value) * 2\nvar answer = twiceNext(4)\n//@ assert answer == 10\nprint answer');
  workspace.importFiles({
    'lib/next.pseudo2': '//@ requires 0 <= value &*& value < 100\n//@ ensures result == value + 1\nfunc next(value)\n    return value + 1\nprint 111',
    'lib/twice.pseudo2': '//@ requires 0 <= value &*& value < 100\n//@ ensures result == (value + 1) * 2\nfunc twiceNext(value)\n    return next(value) * 2\nprint 222',
    'unrelated.pseudo2': 'var answer = 99\nwhile true\n    print answer',
    'broken.pseudo2': '/* unclosed comment'
  });
  workspace.open('main.pseudo2');
  const analysis = await analyzeWorkspace(createPseudo2Services(EmptyFileSystem), workspace.compile(), URI.parse('memory:/native-workspace.pseudo2'));
  expect(analysis.diagnostics.filter(diagnostic => diagnostic.severity === 1)).toEqual([]);
  const program = analysis.document.parseResult.value;
  const directory = await mkdtemp(join(tmpdir(), 'pseudo2-workspace-proof-'));
  try {
    for (const direct of [false, true]) {
      const generate = direct
        ? (runtime: 'implementation' | 'contracts') => generateDirectCProgram(program, { runtime })
        : (runtime: 'implementation' | 'contracts') => generateCProgram(program, undefined, { runtime, moduleName: 'runtime' });
      if (resolveCCompiler()) {
        const result = await runCSource(generate('implementation'), 'workspace.c');
        expect(result.ok, result.stderr).toBe(true);
        expect(result.stdout.trim()).toBe('10');
      }
      if (existsSync(verifastExe)) {
        const file = join(directory, direct ? 'direct.c' : 'runtime.c');
        await writeFile(file, generate('contracts'), 'utf8');
        const result = await runVeriFast({ verifastExe, file, compileOnly: true, timeoutMs: 30_000 });
        expect(result.ok, result.stderr || result.stdout).toBe(true);
      }
    }
  } finally {
    if (!resolve(directory).startsWith(resolve(tmpdir()) + sep)) throw new Error('Unsafe test cleanup');
    await rm(directory, { recursive: true, force: true });
  }
}, 120_000);

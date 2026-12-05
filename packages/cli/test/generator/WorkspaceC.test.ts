/**
 * @file WorkspaceC.test.ts
 * @brief Prueft native C-Ausfuehrung und VeriFast fuer isolierte Workspace-Dateien.
 * @author Abdul
 */
import { existsSync } from 'node:fs';
import { mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EmptyFileSystem, URI } from 'langium';
import { NodeFileSystem } from 'langium/node';
import { expect, test } from 'vitest';
import { analyzeWorkspace, createPseudo2Services, generateCProgram, generateDirectCProgram, Pseudo2Workspace, type Program } from 'pseudo2-language';
import { extractAstNode } from '../../src/common/util.js';
import { resolveCCompiler, runCSource } from '../../src/execution/c-runner.js';
import { runVeriFast } from '../../src/execution/verifast.js';

const root = fileURLToPath(new URL('../../../..', import.meta.url));
const verifastExe = join(root, 'verifast-26.01', 'bin', 'verifast.exe');

test.each([false, true])('both C variants execute and VeriFast verifies the program (explicit imports: %s)', async imports => {
  const declarations = '//@ requires 0 <= value &*& value < 100\n//@ ensures result == value + 1\nfunc next(value)\n    return value + 1\n//@ requires 0 <= value &*& value < 100\n//@ ensures result == (value + 1) * 2\nfunc twiceNext(value)\n    return next(value) * 2\n';
  const main = (imports ? 'import "lib/twice.pseudo2"\n' : declarations) + 'var answer = twiceNext(4)\n//@ assert answer == 10\nprint answer';
  const workspace = new Pseudo2Workspace(main);
  const files = {
    'lib/next.pseudo2': '//@ requires 0 <= value &*& value < 100\n//@ ensures result == value + 1\nfunc next(value)\n    return value + 1\nprint 111',
    'lib/twice.pseudo2': 'import "next.pseudo2"\n//@ requires 0 <= value &*& value < 100\n//@ ensures result == (value + 1) * 2\nfunc twiceNext(value)\n    return next(value) * 2\nprint 222',
    'unrelated.pseudo2': 'var answer = 99\nwhile true\n    print answer',
    'broken.pseudo2': '/* unclosed comment'
  };
  workspace.importFiles(files);
  workspace.open('main.pseudo2');
  const analysis = await analyzeWorkspace(createPseudo2Services(EmptyFileSystem), workspace.compile(), URI.parse('memory:/native-workspace.pseudo2'));
  expect(analysis.diagnostics.filter(diagnostic => diagnostic.severity === 1)).toEqual([]);
  let program = analysis.document.parseResult.value;
  const directory = await mkdtemp(join(tmpdir(), 'pseudo2-workspace-proof-'));
  try {
    if (imports) {
      await mkdir(join(directory, 'lib'));
      for (const [name, text] of Object.entries({ 'main.pseudo2': main, ...files })) await writeFile(join(directory, name), text, 'utf8');
      program = await extractAstNode<Program>(join(directory, 'main.pseudo2'), createPseudo2Services(EmptyFileSystem).Pseudo2);
      // Der native Language Server muss dieselben Dateien laden und transitive Aenderungen nachfuehren.
      const native = createPseudo2Services(NodeFileSystem);
      const builder = native.shared.workspace.DocumentBuilder;
      const mainDocument = await native.shared.workspace.LangiumDocuments.getOrCreateDocument(URI.file(join(directory, 'main.pseudo2')));
      await builder.build([mainDocument], { validation: true });
      expect(mainDocument.diagnostics?.filter(error => error.severity === 1)).toEqual([]);
      const next = URI.file(join(directory, 'lib/next.pseudo2'));
      await writeFile(next.fsPath, files['lib/next.pseudo2'] + '\nfunc twiceNext(value)\n    return value', 'utf8');
      await builder.update([next], []);
      expect(mainDocument.diagnostics?.some(error => error.code === 'DUPLICATE_ELEMENT')).toBe(true);
      await writeFile(next.fsPath, files['lib/next.pseudo2'], 'utf8');
      await builder.update([next], []);
      expect(mainDocument.diagnostics?.filter(error => error.severity === 1)).toEqual([]);
      await rm(next.fsPath);
      await builder.update([], [next]);
      const twiceDocument = native.shared.workspace.LangiumDocuments.getDocument(URI.file(join(directory, 'lib/twice.pseudo2')));
      expect(twiceDocument?.diagnostics?.some(error => error.code === 'INVALID_IMPORT')).toBe(true);
      await writeFile(next.fsPath, files['lib/next.pseudo2'], 'utf8');
      await builder.update([next], []);
      expect(mainDocument.diagnostics?.filter(error => error.severity === 1)).toEqual([]);
      expect(twiceDocument?.diagnostics?.filter(error => error.severity === 1)).toEqual([]);
    }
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

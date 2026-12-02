/**
 * @file Workspace.test.ts
 * @brief Prueft Workspace-Importe und voneinander isolierte Programme.
 * @author Abdul
 */
import { runInNewContext } from 'node:vm';
import { EmptyFileSystem, URI } from 'langium';
import { describe, expect, test } from 'vitest';
import { Pseudo2Workspace, parseWorkspace, WorkspaceSource, workspacePath, WORKSPACE_LIMITS } from '../../src/workspace/pseudo2-workspace.js';
import { analyzeWorkspace } from '../../src/workspace/workspace-language.js';
import { createPseudo2Services } from '../../src/pseudo2-module.js';
import { generateProgram } from '../../src/generators/javascript/generator-core.js';
import { generateDirectCProgramWithSourceMap } from '../../src/generators/c/c-generator-direct.js';
import { generateGraphvizArtifacts } from '../../src/generators/generator-artifacts.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';

let counter = 0;
function project(files: Record<string, string>, entryFile = 'main.pseudo2') {
  return parseWorkspace({ format: 'pseudo2-workspace', version: 1, files, folders: [], activeFile: entryFile, entryFile });
}
async function analyze(files: Record<string, string>, entryFile = 'main.pseudo2') {
  const source = new WorkspaceSource(project(files, entryFile));
  return analyzeWorkspace(createPseudo2Services(EmptyFileSystem), source, URI.parse(`memory:/project-test-${counter++}.pseudo2`));
}

/** Fuehrt einen selektierten AST isoliert mit kurzem Timeout aus. */
function outputOf(program: Parameters<typeof generateProgram>[0]): string {
  const output: string[] = [];
  runInNewContext(generateProgram(program), { console: {
    log: (value: unknown) => output.push(`${value}\n`),
    __ps2_write: (value: unknown, ending: string) => output.push(`${value}${ending}`)
  } }, { timeout: 1000 });
  return output.join('');
}

describe('Pseudo2 workspace', () => {
  test('supports nested folders, files, entry selection and JSON round trips', () => {
    const workspace = new Pseudo2Workspace('print 1');
    workspace.create('lib/types', true);
    workspace.create('lib/types/edge.pseudo2');
    workspace.update('struct Edge\n    num key\n    Edge next');
    workspace.open('main.pseudo2');
    const restored = new Pseudo2Workspace('');
    restored.replace(JSON.parse(JSON.stringify(workspace.snapshot())));
    expect(restored.snapshot()).toEqual(workspace.snapshot());
    expect(restored.folders).toEqual(['lib', 'lib/types']);
    expect(restored.entryFile).toBe('main.pseudo2');
  });
  test('moves the active entry file with its draft, source map and a single change event', () => {
    const workspace = new Pseudo2Workspace('print 1');
    workspace.create('lib/nested', true); workspace.update('print 42');
    const source = workspace.compile();
    const changes: unknown[] = [];
    workspace.subscribe((kind, move) => changes.push({ kind, move }));
    workspace.moveFile('main.pseudo2', 'lib/nested');
    expect(workspace.activeFile).toBe('lib/nested/main.pseudo2');
    expect(workspace.entryFile).toBe(workspace.activeFile);
    expect(workspace.source).toBe('print 42');
    expect(Object.keys(workspace.files)).toEqual(['lib/nested/main.pseudo2']);
    expect(workspace.compile()).not.toBe(source);
    expect(workspace.compile().location(1)).toEqual({ path: workspace.activeFile, line: 1 });
    expect(changes).toEqual([{ kind: 'structure', move: { type: 'move', from: 'main.pseudo2', to: 'lib/nested/main.pseudo2' } }]);
    const unchanged = workspace.compile();
    workspace.moveFile(workspace.activeFile, 'lib/nested');
    expect(workspace.compile()).toBe(unchanged);
    expect(changes).toHaveLength(1);
    workspace.moveFile(workspace.activeFile, '');
    expect(workspace.activeFile).toBe('main.pseudo2');
    expect(workspace.entryFile).toBe('main.pseudo2');
    expect(workspace.source).toBe('print 42');
    const restored = new Pseudo2Workspace(''); restored.replace(JSON.parse(JSON.stringify(workspace.snapshot())));
    expect(restored.snapshot()).toEqual(workspace.snapshot());
  });
  test('moves inactive files without changing the execution target', () => {
    const workspace = new Pseudo2Workspace('print helper()');
    workspace.importFiles({ 'helper.pseudo2': 'func helper()\n    return 3' });
    workspace.open('main.pseudo2'); workspace.create('lib', true);
    workspace.moveFile('helper.pseudo2', 'lib');
    expect(workspace.activeFile).toBe('main.pseudo2');
    expect(workspace.entryFile).toBe('main.pseudo2');
    expect(workspace.files['lib/helper.pseudo2']).toBe('func helper()\n    return 3');
    expect(Object.hasOwn(workspace.files, 'helper.pseudo2')).toBe(false);
  });
  test('rejects file and folder collisions without changing either file or the compilation', () => {
    const workspace = new Pseudo2Workspace('print 1');
    workspace.importFiles({ 'target/main.pseudo2': 'print 2' });
    workspace.create('other/main.pseudo2', true); workspace.open('main.pseudo2');
    const before = workspace.snapshot(), compiled = workspace.compile();
    for (const target of ['target', 'other']) {
      expect(() => workspace.moveFile('main.pseudo2', target)).toThrow(/existiert bereits/);
      expect(workspace.snapshot()).toEqual(before);
      expect(workspace.compile()).toBe(compiled);
    }
  });
  test.each([
    ['missing.pseudo2', ''], ['../main.pseudo2', ''], ['main.pseudo2', '../outside'],
    ['main.pseudo2', 'missing'], ['main.pseudo2', 'main.pseudo2']
  ])('rejects invalid move %s to %s transactionally', (path, folder) => {
    const workspace = new Pseudo2Workspace('print 1'); const before = workspace.snapshot();
    expect(() => workspace.moveFile(path, folder)).toThrow();
    expect(workspace.snapshot()).toEqual(before);
  });
  test('renames active and inactive files in place without losing source or entry selection', () => {
    const workspace = new Pseudo2Workspace('print 1');
    workspace.create('lib', true); workspace.moveFile('main.pseudo2', 'lib');
    workspace.update('print 42'); workspace.renameFile('lib/main.pseudo2', 'renamed.pseudo2');
    expect(workspace.activeFile).toBe('lib/renamed.pseudo2');
    expect(workspace.entryFile).toBe(workspace.activeFile);
    expect(workspace.source).toBe('print 42');
    workspace.importFiles({ 'task.pseudo2': 'print 7' });
    workspace.renameFile('lib/renamed.pseudo2', 'main.pseudo2');
    expect(workspace.activeFile).toBe('task.pseudo2');
    expect(workspace.entryFile).toBe('lib/main.pseudo2');
    expect(workspace.files['lib/main.pseudo2']).toBe('print 42');
    const unchanged = workspace.compile(); workspace.renameFile('task.pseudo2', 'task.pseudo2');
    expect(workspace.compile()).toBe(unchanged);
  });
  test.each(['', '../bad.pseudo2', 'sub/bad.pseudo2', 'sub\\bad.pseudo2', 'wrong.txt', '/absolute.pseudo2'])('rejects invalid rename %s transactionally', name => {
    const workspace = new Pseudo2Workspace('print 1'), before = workspace.snapshot();
    expect(() => workspace.renameFile('main.pseudo2', name)).toThrow();
    expect(workspace.snapshot()).toEqual(before);
  });
  test('never overwrites another file or folder when renaming', () => {
    const workspace = new Pseudo2Workspace('print 1');
    workspace.importFiles({ 'existing.pseudo2': 'print 2' }); workspace.create('folder.pseudo2', true);
    const before = workspace.snapshot();
    for (const name of ['existing.pseudo2', 'folder.pseudo2']) {
      expect(() => workspace.renameFile('main.pseudo2', name)).toThrow(/existiert bereits/);
      expect(workspace.snapshot()).toEqual(before);
    }
  });
  test('deletes files with a preferred adjacent tab and reassigns the entry file', () => {
    const workspace = new Pseudo2Workspace('print 1');
    workspace.importFiles({ 'a.pseudo2': 'print 2', 'z.pseudo2': 'print 3' }); workspace.open('main.pseudo2');
    workspace.deleteFile('a.pseudo2');
    expect(workspace.activeFile).toBe('main.pseudo2');
    workspace.deleteFile('main.pseudo2', 'z.pseudo2');
    expect(workspace.activeFile).toBe('z.pseudo2');
    expect(workspace.entryFile).toBe('z.pseudo2');
    expect(workspace.source).toBe('print 3');
    expect(Object.keys(workspace.files)).toEqual(['z.pseudo2']);
  });
  test('preserves active selection when only the entry file is deleted', () => {
    const workspace = new Pseudo2Workspace('print 1'); workspace.importFiles({ 'task.pseudo2': 'print 2' });
    workspace.deleteFile('main.pseudo2');
    expect(workspace.activeFile).toBe('task.pseudo2'); expect(workspace.entryFile).toBe('task.pseudo2');
  });
  test('keeps deleting the last file exportable and supports creation and imports afterwards', () => {
    const workspace = new Pseudo2Workspace('print 1');
    const events: unknown[] = []; workspace.subscribe((kind, change) => events.push({ kind, change }));
    workspace.deleteFile('main.pseudo2');
    expect(events).toEqual([{ kind: 'structure', change: { type: 'delete', path: 'main.pseudo2' } }]);
    expect(workspace.activeFile).toBe(''); expect(workspace.entryFile).toBe(''); expect(workspace.source).toBe('');
    expect(workspace.compile().text).toBe(''); expect(workspace.compile().location(1)).toEqual({ path: '', line: 1 });
    expect(() => workspace.update('print 9')).toThrow(/Keine Datei/);
    const restored = new Pseudo2Workspace('print 99'); restored.replace(JSON.parse(JSON.stringify(workspace.snapshot())));
    expect(restored.snapshot()).toEqual(workspace.snapshot());
    restored.create('folder', true); restored.create('folder/new.pseudo2');
    expect(restored.entryFile).toBe('folder/new.pseudo2'); expect(restored.activeFile).toBe(restored.entryFile);
    restored.deleteFile('folder/new.pseudo2'); restored.importFiles({ 'imported.pseudo2': 'print 7' });
    expect(restored.entryFile).toBe('imported.pseudo2'); expect(restored.source).toBe('print 7');
  });
  test('rejects invalid deletions and inconsistent empty workspace metadata without partial changes', () => {
    const workspace = new Pseudo2Workspace('print 1'), before = workspace.snapshot();
    for (const [path, next] of [['missing.pseudo2', undefined], ['../main.pseudo2', undefined], ['main.pseudo2', 'main.pseudo2'], ['main.pseudo2', 'missing.pseudo2']] as const) {
      expect(() => workspace.deleteFile(path, next)).toThrow(); expect(workspace.snapshot()).toEqual(before);
    }
    expect(() => parseWorkspace({ ...before, files: {} })).toThrow(/leeren Workspaces/);
    expect(() => parseWorkspace({ ...before, activeFile: '', entryFile: '' })).toThrow();
  });
  test.each(['../secret.pseudo2', '/absolute.pseudo2', 'C:/file.pseudo2', 'a//x', './x', 'a/../x'])('rejects unsafe path %s', path => {
    expect(() => workspacePath(path)).toThrow();
  });
  test('imports transactionally and rejects path aliases and directory conflicts', () => {
    const workspace = new Pseudo2Workspace('print 1');
    expect(() => workspace.importFiles({ 'ok.pseudo2': '', '../bad.pseudo2': '' })).toThrow();
    expect(Object.keys(workspace.files)).toEqual(['main.pseudo2']);
    expect(() => workspace.importFiles({ 'main.pseudo2': '' })).toThrow(/bereits/);
    expect(() => project({ 'a.pseudo2': '', 'a.pseudo2/b.pseudo2': '' }, 'a.pseudo2')).toThrow();
    expect(() => project({ 'a\\b.pseudo2': '', 'a/b.pseudo2': '' }, 'a/b.pseudo2')).toThrow(/Doppelter/);
  });
  test('accepts exact source limits even when the JSON container exceeds the project limit', () => {
    const source = 'a'.repeat(WORKSPACE_LIMITS.fileBytes);
    const files = Object.fromEntries(['main', 'a', 'b', 'c', 'd'].map(name => [`${name}.pseudo2`, source]));
    const data = project(files);
    expect(new TextEncoder().encode(JSON.stringify(data)).length).toBeGreaterThan(WORKSPACE_LIMITS.totalBytes);
    expect(project(JSON.parse(JSON.stringify(data)).files)).toEqual(data);
    expect(() => project({ ...files, 'extra.pseudo2': 'x' })).toThrow(/10 MB/);
  });
  test('enforces the per-file limit in UTF-8 bytes, not JavaScript character counts', () => {
    const source = '\u00e4'.repeat(WORKSPACE_LIMITS.fileBytes / 2);
    expect(project({ 'main.pseudo2': source }).files['main.pseudo2']).toBe(source);
    expect(() => project({ 'main.pseudo2': source + 'x' })).toThrow(/2 MB/);
  });
  test('keeps only the active file with local line maps and UTF-16 offsets', () => {
    const source = new WorkspaceSource(project({ 'z.pseudo2': 'print 2\r\n', 'main.pseudo2': 'print "x"', 'a.pseudo2': 'print "unicode"' }, 'z.pseudo2'));
    expect(source.files.map(file => file.path)).toEqual(['z.pseudo2']);
    expect(source.text).toBe('print 2\n');
    for (const file of source.files) {
      expect(source.location(source.programLine(file.path, 1))).toEqual({ path: file.path, line: 1 });
      expect(source.text.slice(source.programOffset(file.path, 2))).toContain(file.source.slice(2));
    }
    expect(() => source.programLine('main.pseudo2', 1)).toThrow(/nicht im Programm/);
    expect(() => source.programOffset('a.pseudo2', 0)).toThrow(/nicht im Programm/);
  });
  test('validates and generates local structs, methods, globals and arrays despite foreign name collisions', async () => {
    const result = await analyze({
      'other/edge.pseudo2': 'struct Edge\n    string key\n    value()\n        return "foreign"',
      'other/math.pseudo2': 'var offset = 99\nfunc sum(x)\n    return "foreign"',
      'main.pseudo2': 'struct Edge\n    num key\n    Edge next\n    value()\n        return key\nvar offset = 2\nfunc sum(A[1..n])\n    var total = offset\n    for i=1 to n\n        total += A[i]\n    return total\nvar E[2] = null as Edge\nvar e = new Edge\ne.key = sum([2,3])\nE[1] = e\nprint E[1].value()'
    });
    expect(result.diagnostics.filter(diagnostic => diagnostic.severity === 1)).toEqual([]);
    const program = result.document.parseResult.value;
    const output: string[] = [];
    runInNewContext(generateProgram(program), { console: {
      log: (value: unknown) => output.push(`${value}\n`),
      __ps2_write: (value: unknown, ending: string) => output.push(`${value}${ending}`)
    } }, { timeout: 1000 });
    expect(output.join('')).toBe('7\n');
    expect(generatePrettyPseudo2(program)).toContain('struct Edge');
    expect(generateGraphvizArtifacts(program).length).toBeGreaterThan(0);
    const c = generateDirectCProgramWithSourceMap(program);
    expect(c.code).toContain('main(');
    expect(c.sourceMap.some(entry => result.source.location(entry.sourceLine).path === 'main.pseudo2')).toBe(true);
    expect(c.code).not.toContain('foreign');
    expect(result.source.files).toHaveLength(1);
  });
  test('ignores syntax and semantic errors in inactive files but reports them when opened', async () => {
    const files = { 'broken.pseudo2': 'func broken()\n    return missing', 'syntax.pseudo2': '/* not closed', 'main.pseudo2': 'print 1' };
    const main = await analyze(files);
    expect(main.diagnostics).toEqual([]);
    expect(outputOf(main.document.parseResult.value)).toBe('1\n');
    const broken = await analyze(files, 'broken.pseudo2');
    expect(broken.diagnostics.some(diagnostic => diagnostic.path === 'broken.pseudo2' && diagnostic.range.start.line === 1 && diagnostic.severity === 1)).toBe(true);
    const syntax = await analyze(files, 'syntax.pseudo2');
    expect(syntax.diagnostics.some(diagnostic => diagnostic.path === 'syntax.pseudo2' && diagnostic.severity === 1)).toBe(true);
  });
  test('runs only the selected file and omits unrelated globals and statements', async () => {
    const files = {
      'main.pseudo2': 'var values = [1,2,3,4]\nfor i=1 to 4\n    print values[i]',
      'task.pseudo2': 'var answer = 6\nprint answer',
      'other.pseudo2': 'func noisy()\n    print 99\n    return 7\nvar unused = noisy()\nprint 0\nwhile true\n    print 8'
    };
    const workspace = new Pseudo2Workspace(''); workspace.replace(project(files)); workspace.open('task.pseudo2');
    const source = workspace.compile();
    const services = createPseudo2Services(EmptyFileSystem);
    const selected = await analyzeWorkspace(services, source, URI.parse('memory:/selected.pseudo2'));
    expect(selected.diagnostics.filter(diagnostic => diagnostic.severity === 1)).toEqual([]);
    expect(outputOf(selected.document.parseResult.value)).toBe('6\n');
    expect(selected.document.parseResult.value.instructions.map(instruction => instruction.$type)).toEqual(['VarDecl', 'PrintCommand']);
    workspace.open('main.pseudo2');
    expect(workspace.compile()).not.toBe(source);
    const main = await analyzeWorkspace(services, workspace.compile(), URI.parse('memory:/main-again.pseudo2'));
    expect(outputOf(main.document.parseResult.value)).toBe('1\n2\n3\n4\n');
  });
  test('keeps language services limited to the active file too', async () => {
    const files = { 'main.pseudo2': 'print 1', 'other.pseudo2': 'func helper()\n    return 2\nprint helper()' };
    const result = await analyzeWorkspace(createPseudo2Services(EmptyFileSystem), new WorkspaceSource(project(files)), URI.parse('memory:/complete.pseudo2'));
    expect(result.document.parseResult.value.instructions).toHaveLength(1);
    expect(result.source.text).toBe('print 1');
  });
  test.each([
    ['var shared = 1', 'print shared'],
    ['func helper()\n    return 2', 'print helper()'],
    ['struct Edge\n    num key', 'var e = new Edge'],
    ['struct Edge\n    num key', 'var E[6] = null as Edge'],
    ['struct Edge\n    num key', 'struct Node\n    Edge next']
  ])('does not resolve declarations from another file: %s', async (other, main) => {
    const result = await analyze({ 'other.pseudo2': other, 'main.pseudo2': main });
    expect(result.diagnostics.some(diagnostic => diagnostic.severity === 1)).toBe(true);
    expect(result.diagnostics.every(diagnostic => diagnostic.path === 'main.pseudo2')).toBe(true);
  });
  test('allows the same globals and functions in every independent file', async () => {
    const files = { 'main.pseudo2': 'var x = 2\nfunc value()\n    return x\nprint value()', 'folder/task.pseudo2': 'var x = 8\nfunc value()\n    return x\nprint value()' };
    for (const [path, expected] of [['main.pseudo2', '2\n'], ['folder/task.pseudo2', '8\n']]) {
      const result = await analyze(files, path);
      expect(result.diagnostics).toEqual([]);
      expect(outputOf(result.document.parseResult.value)).toBe(expected);
    }
  });
  test('does not turn other files into an empty active program or follow legacy entry metadata', async () => {
    const data = project({ 'main.pseudo2': '', 'other.pseudo2': 'print 99' });
    data.entryFile = 'other.pseudo2';
    const source = new WorkspaceSource(data);
    expect(source.text).toBe('');
    const result = await analyzeWorkspace(createPseudo2Services(EmptyFileSystem), source, URI.parse('memory:/empty.pseudo2'));
    expect(result.document.parseResult.value.instructions).toHaveLength(0);
  });
  test('keeps simultaneously indexed language-server documents separate', async () => {
    const services = createPseudo2Services(EmptyFileSystem);
    const factory = services.shared.workspace.LangiumDocumentFactory;
    const documents = [
      factory.fromString('var x = 1\nfunc value()\n    return x\nstruct Edge\n    num key\nvar privateValue = 5\nfunc hidden()\n    return 5\nstruct Private\n    num key', URI.parse('memory:/folder/one.pseudo2')),
      factory.fromString('var x = 2\nfunc value()\n    return x\nstruct Edge\n    string key\nprint value()', URI.parse('memory:/folder/two.pseudo2')),
      factory.fromString('print privateValue\nprint hidden()\nvar e = new Private', URI.parse('memory:/another-workspace/three.pseudo2'))
    ];
    await services.shared.workspace.DocumentBuilder.build(documents, { validation: true });
    expect(documents[0].diagnostics?.filter(diagnostic => diagnostic.severity === 1)).toEqual([]);
    expect(documents[1].diagnostics?.filter(diagnostic => diagnostic.severity === 1)).toEqual([]);
    expect(documents[2].diagnostics?.filter(diagnostic => diagnostic.severity === 1).length).toBeGreaterThanOrEqual(3);
  });
  test('does not leak declarations from previous analyses', async () => {
    const services = createPseudo2Services(EmptyFileSystem);
    const uri = URI.parse('memory:/repeated-project.pseudo2');
    await analyzeWorkspace(services, new WorkspaceSource(project({ 'main.pseudo2': 'func previous()\n    return 1' })), uri);
    const result = await analyzeWorkspace(services, new WorkspaceSource(project({ 'main.pseudo2': 'print previous()' })), uri);
    expect(result.diagnostics.some(diagnostic => diagnostic.severity === 1)).toBe(true);
    expect([...services.shared.workspace.LangiumDocuments.all]).toHaveLength(0);
    const builderState = services.shared.workspace.DocumentBuilder as unknown as { buildState: Map<string, unknown> };
    expect(builderState.buildState.size).toBe(0);
  });
});

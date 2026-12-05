/**
 * @file Imports.test.ts
 * @brief Prueft explizite Imports ohne implizite Verknuepfung fremder Programme.
 * @author Abdul
 */
import { EmptyFileSystem, URI } from 'langium';
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';
import { createPseudo2Services } from '../../src/pseudo2-module.js';
import { Pseudo2Workspace } from '../../src/workspace/pseudo2-workspace.js';
import { analyzeWorkspace } from '../../src/workspace/workspace-language.js';
import { loadWorkspaceSource } from '../../src/workspace/load-workspace-source.js';
import { generateProgram } from '../../src/generators/javascript/generator-core.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { generateDirectCProgram } from '../../src/generators/c/c-generator-direct.js';

let counter = 0;
async function analyze(files: Record<string, string>, entry = 'main.pseudo2') {
  const workspace = new Pseudo2Workspace('');
  workspace.replace({ format: 'pseudo2-workspace', version: 1, files, folders: [], activeFile: entry, entryFile: entry });
  const services = createPseudo2Services(EmptyFileSystem);
  return { ...await analyzeWorkspace(services, workspace.compile(), URI.parse(`memory:/imports-${counter++}.pseudo2`)), services };
}
function output(program: Parameters<typeof generateProgram>[0]): string {
  const values: string[] = [];
  runInNewContext(generateProgram(program), { console: {
    log: (value: unknown) => values.push(`${value}\n`),
    __ps2_write: (value: unknown, ending: string) => values.push(`${value}${ending}`)
  } }, { timeout: 1000 });
  return values.join('');
}
const errors = (result: Awaited<ReturnType<typeof analyze>>) => result.diagnostics.filter(diagnostic => diagnostic.severity === 1);

describe('explicit Pseudo2 imports', () => {
  test('imports functions, structs and globals, but does not execute library demos', async () => {
    const result = await analyze({
      'lib/types.pseudo2': 'struct Item\n    num key\n    value()\n        return key\nprint 998',
      'lib/math.pseudo2': 'var offset = 2\nfunc add(value)\n    return value + offset\nprint 999\nwhile true\n    print 0',
      'unused.pseudo2': 'var offset = missing\nfunc add(value)\n    return 100',
      'main.pseudo2': 'import "lib/types.pseudo2"\nimport "lib/math.pseudo2"\nvar item = new Item\nitem.key = add(5)\nprint item.value()'
    });
    expect(errors(result)).toEqual([]);
    expect(output(result.document.parseResult.value)).toBe('7\n');
    expect(result.source.files.map(file => file.path)).toEqual(['lib/types.pseudo2', 'lib/math.pseudo2', 'main.pseudo2']);
    const pretty = generatePrettyPseudo2(result.document.parseResult.value);
    expect(pretty).toContain('import "lib/math.pseudo2"');
    expect(pretty).not.toContain('func add');
    expect(generateDirectCProgram(result.document.parseResult.value)).toContain('main(');
  });
  test('resolves relative and transitive paths and loads diamond dependencies only once', async () => {
    const result = await analyze({
      'lib/base.pseudo2': 'var base = 2\nfunc shared(value)\n    return value + base',
      'lib/left.pseudo2': 'import "./base.pseudo2"\nfunc left(value)\n    return shared(value)',
      'lib/right.pseudo2': 'import "base.pseudo2"\nfunc right(value)\n    return shared(value)',
      'tasks/main.pseudo2': 'import "../lib/left.pseudo2"\nimport "../lib/right.pseudo2"\nimport "../lib/./base.pseudo2"\nprint left(3) + right(4)'
    }, 'tasks/main.pseudo2');
    expect(errors(result)).toEqual([]);
    expect(output(result.document.parseResult.value)).toBe('11\n');
    expect(result.source.files.filter(file => file.path === 'lib/base.pseudo2')).toHaveLength(1);
  });
  test('preserves every line and offset when demos precede library declarations', async () => {
    const library = 'f()\nwhile false\n    print 999\nfunc double(value)\n    return value * 2\nfunc f()\n    print 888';
    const main = 'import "lib.pseudo2"\nprint double(3)';
    const result = await analyze({ 'main.pseudo2': main, 'lib.pseudo2': library });
    expect(errors(result)).toEqual([]);
    expect(output(result.document.parseResult.value)).toBe('6\n');
    const double = result.document.parseResult.value.instructions.find(node => 'name' in node && node.name === 'double')!;
    expect(result.source.location(double.$cstNode!.range.start.line + 1)).toEqual({ path: 'lib.pseudo2', line: 4 });
    expect(result.source.programOffset('main.pseudo2', main.indexOf('double'))).toBe(result.source.text.lastIndexOf('double'));
    const inline = await analyze({ 'main.pseudo2': 'import "lib.pseudo2"',
      'lib.pseudo2': 'f() var offset = missing\nfunc f()\n    print 0' });
    expect(errors(inline).some(error => error.path === 'lib.pseudo2' && error.range.start.line === 0 && error.range.start.character === 17)).toBe(true);
  });
  test.each(['missing.pseudo2', '../outside.pseudo2', '/absolute.pseudo2', 'https://host/code.pseudo2', 'wrong.txt'])('reports invalid or missing import %s at the import line', async path => {
    const result = await analyze({ 'main.pseudo2': `print 1\nimport ${JSON.stringify(path)}` });
    expect(errors(result).some(error => error.path === 'main.pseudo2' && error.range.start.line === 1 && String(error.message).includes('Import'))).toBe(true);
  });
  test('reports cycles without recursion or executing any part', async () => {
    const result = await analyze({ 'main.pseudo2': 'import "a.pseudo2"\nprint 1', 'a.pseudo2': 'import "main.pseudo2"' });
    expect(errors(result).some(error => error.path === 'a.pseudo2' && String(error.message).includes('Importzyklus'))).toBe(true);
  });
  test('reports syntax and linking failures in imported files at their local locations', async () => {
    const result = await analyze({ 'main.pseudo2': 'import "lib.pseudo2"\nprint value()', 'lib.pseudo2': 'func value()\n    return missing' });
    expect(errors(result).some(error => error.path === 'lib.pseudo2' && error.range.start.line === 1)).toBe(true);
    const broken = await analyze({ 'main.pseudo2': 'import "lib.pseudo2"', 'lib.pseudo2': '/* not closed' });
    expect(errors(broken).some(error => error.path === 'lib.pseudo2')).toBe(true);
  });
  test.each([
    ['var x = 1', 'var x = 2'],
    ['func value()\n    return 1', 'func value()\n    return 2'],
    ['struct Item\n    num key', 'struct Item\n    string key']
  ])('reports imported name conflicts rather than silently selecting one', async (first, second) => {
    const result = await analyze({ 'main.pseudo2': `import "lib.pseudo2"\n${second}`, 'lib.pseudo2': first });
    expect(errors(result).some(error => error.code === 'DUPLICATE_ELEMENT')).toBe(true);
  });
  test('does not let a library refer back to its importer or to a sibling import', async () => {
    const result = await analyze({
      'main.pseudo2': 'import "left.pseudo2"\nimport "right.pseudo2"\nvar rootOnly = 1\nprint left()',
      'left.pseudo2': 'func left()\n    return rootOnly + rightOnly',
      'right.pseudo2': 'var rightOnly = 2'
    });
    expect(errors(result).filter(error => error.path === 'left.pseudo2').length).toBeGreaterThanOrEqual(2);
  });
  test.each(['var same = 1', 'func same()\n    return 1', 'struct Same\n    num key'])('rejects conflicting sibling exports: %s', async declaration => {
    const result = await analyze({
      'main.pseudo2': 'import "left.pseudo2"\nimport "right.pseudo2"\nprint 1',
      'left.pseudo2': declaration, 'right.pseudo2': declaration
    });
    expect(errors(result).some(error => error.path === 'main.pseudo2' && error.code === 'DUPLICATE_ELEMENT')).toBe(true);
  });
  test('only allows imports at the top level, not in branches or functions', async () => {
    const result = await analyze({ 'main.pseudo2': 'func value()\n    import "lib.pseudo2"\n    return 1\nprint value()', 'lib.pseudo2': 'print 9' });
    expect(errors(result).some(error => error.code === 'INVALID_IMPORT')).toBe(true);
  });
  test('keeps existing file isolation when no import is present', async () => {
    const result = await analyze({ 'main.pseudo2': 'var x = 1\nprint x', 'other.pseudo2': 'var x = missing' });
    expect(errors(result)).toEqual([]); expect(output(result.document.parseResult.value)).toBe('1\n');
  });
  test('distinguishes a filled array of arrays from a flat literal in an imported call', async () => {
    const main = 'import "bib.pseudo2"\nimport "Test.pseudo2"\nfunc square(value)\n    return value * value\nvar value = [1,2,3,4]\nfor i=1 to 4\n    print square(value[i])\nprint false ? "hallo" : "jo"\nprint "Ausf\u00fchren"\nprint Quadrat(100)\nvar B[4] = [15,6,8,9]\nfor j=1 to 4\n    print squares(B[j])';
    const libraries = {
      'bib.pseudo2': 'func Quadrat(x)\n    return x*x\nvar x=20\nprint Quadrat(x)',
      'Test.pseudo2': 'func squares(value)\n    return value * value\nvar values=[1,2,3,4,5,6]\nfor i=1 to 6\n    print squares(values[i])\nprint false ? "hallo" : "jok"\nprint "Ausf\u00fchrenn"'
    };
    const nested = await analyze({ ...libraries, 'main.pseudo2': main });
    expect(errors(nested).some(error => error.path === 'main.pseudo2' && error.code === 'CONSISTENT_ARRAY_TYPE_OF_PARA')).toBe(true);
    const flat = await analyze({ ...libraries, 'main.pseudo2': main.replace('var B[4] =', 'var B =') });
    expect(errors(flat)).toEqual([]);
    expect(output(flat.document.parseResult.value)).toBe('1\n4\n9\n16\njo\nAusf\u00fchren\n10000\n225\n36\n64\n81\n');
  });
  test('keeps synthetic completion nodes in their own module after imports', async () => {
    const main = 'import "lib.pseudo2"\nvar rootOnly = 1\nprint ro';
    const result = await analyze({ 'main.pseudo2': main, 'lib.pseudo2': 'var libraryOnly = 2' });
    const completion = await result.services.Pseudo2.lsp.CompletionProvider?.getCompletion(result.document, {
      textDocument: { uri: result.document.uri.toString() },
      position: result.document.textDocument.positionAt(result.source.programOffset('main.pseudo2', main.length))
    });
    expect(completion?.items.map(item => item.label)).toContain('rootOnly');
  });
  test('reads only reachable files through the host adapter and diagnoses missing files', async () => {
    const read: string[] = [];
    const files: Record<string, string> = { 'main.pseudo2': 'import "lib.pseudo2"\nimport "missing.pseudo2"', 'lib.pseudo2': 'var x = 1' };
    const source = await loadWorkspaceSource('main.pseudo2', async path => {
      read.push(path); if (!(path in files)) throw new Error('not found'); return files[path];
    });
    expect(read).toEqual(['main.pseudo2', 'lib.pseudo2', 'missing.pseudo2']);
    expect(source.diagnostics).toHaveLength(1);
  });
  test('native Langium services resolve imports between indexed documents only when explicit', async () => {
    const services = createPseudo2Services(EmptyFileSystem);
    const factory = services.shared.workspace.LangiumDocumentFactory;
    const library = factory.fromString('var x = 2\nfunc value()\n    return x\nstruct Item\n    num key', URI.parse('memory:/lib.pseudo2'));
    const main = factory.fromString('import "lib.pseudo2"\nvar item = new Item\nitem.key = value()\nprint item.key', URI.parse('memory:/main.pseudo2'));
    const isolated = factory.fromString('print value()', URI.parse('memory:/isolated.pseudo2'));
    await services.shared.workspace.DocumentBuilder.build([library, main, isolated], { validation: true });
    expect(main.diagnostics?.filter(error => error.severity === 1)).toEqual([]);
    expect(isolated.diagnostics?.some(error => error.severity === 1)).toBe(true);
  });
  test('native language services infer imported struct parameters from callers', async () => {
    const services = createPseudo2Services(EmptyFileSystem);
    const factory = services.shared.workspace.LangiumDocumentFactory;
    const library = factory.fromString('struct Item\n    num key\nfunc keyOf(item)\n    return item.key', URI.parse('memory:/lib.pseudo2'));
    services.shared.workspace.LangiumDocuments.addDocument(library);
    await services.shared.workspace.DocumentBuilder.build([library], { validation: true });
    expect(library.diagnostics?.some(error => error.severity === 1)).toBe(true);
    const main = factory.fromString('import "lib.pseudo2"\nvar item = new Item\nitem.key = 7\nprint keyOf(item)', URI.parse('memory:/main.pseudo2'));
    await services.shared.workspace.DocumentBuilder.build([main], { validation: true });
    expect(library.diagnostics?.filter(error => error.severity === 1)).toEqual([]);
    expect(main.diagnostics?.filter(error => error.severity === 1)).toEqual([]);
  });
  test('native services diagnose sibling conflicts on an import in the owning file', async () => {
    const services = createPseudo2Services(EmptyFileSystem);
    const factory = services.shared.workspace.LangiumDocumentFactory;
    const left = factory.fromString('func same()\n    return 1', URI.parse('memory:/left.pseudo2'));
    const right = factory.fromString('func same()\n    return 2', URI.parse('memory:/right.pseudo2'));
    const main = factory.fromString('import "left.pseudo2"\nimport "right.pseudo2"', URI.parse('memory:/main.pseudo2'));
    await services.shared.workspace.DocumentBuilder.build([left, right, main], { validation: true });
    expect(main.diagnostics?.some(error => error.code === 'DUPLICATE_ELEMENT' && error.range.start.line === 1)).toBe(true);
  });
});

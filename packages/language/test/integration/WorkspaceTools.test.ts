/** Prüft Workspace-Werkzeuge ohne Browser und ohne Änderungen an der Sprachgrammatik. */
import { expect, test } from 'vitest';
import { searchWorkspace, replaceWorkspaceMatches } from '../../src/browser/workspace-search.js';
import { inspectWorkspaceSymbol } from '../../src/browser/workspace-symbols.js';
import { validateEditorSettings } from '../../src/browser/editor-settings.js';
import { Pseudo2Workspace } from '../../src/workspace/pseudo2-workspace.js';

test('sucht über Dateien und berücksichtigt Großschreibung, Wortgrenzen und reguläre Ausdrücke', () => {
  const files = { 'a.pseudo2': 'var count = 1\nprint count', 'b.pseudo2': 'var counter = 2\nprint COUNT' };
  expect(searchWorkspace(files, { text: 'count' })).toHaveLength(4);
  expect(searchWorkspace(files, { text: 'count', wholeWord: true })).toHaveLength(3);
  expect(searchWorkspace(files, { text: 'count', wholeWord: true, caseSensitive: true })).toHaveLength(2);
  const matches = searchWorkspace(files, { text: 'print (count)', regexp: true }, 'write $1 $$');
  expect(matches[0]).toMatchObject({ path: 'a.pseudo2', line: 2, column: 1, replacement: 'write count $' });
  expect(() => searchWorkspace(files, { text: '[', regexp: true })).toThrow('ungültig');
});

test('ersetzt atomar, behandelt leere Treffer und verweigert veraltete Suchstände', () => {
  const workspace = new Pseudo2Workspace('print 1\nprint 1');
  const snapshot = workspace.snapshot();
  const matches = searchWorkspace(snapshot.files, { text: '1' }, '123');
  expect(replaceWorkspaceMatches(snapshot, snapshot.files, matches).files['main.pseudo2']).toBe('print 123\nprint 123');
  workspace.update('print 2');
  expect(() => replaceWorkspaceMatches(workspace.snapshot(), snapshot.files, matches)).toThrow('inzwischen');
  const starts = searchWorkspace(snapshot.files, { text: '^', regexp: true }, '// ');
  expect(replaceWorkspaceMatches(snapshot, snapshot.files, starts).files['main.pseudo2']).toBe('// print 1\n// print 1');
  expect(() => searchWorkspace(snapshot.files, { text: '1' }, '', 1)).toThrow('eingrenzen');
});

test('findet Definitionen und Referenzen ohne gleichnamige Variablen anderer Programme zu verbinden', async () => {
  const workspace = new Pseudo2Workspace('var count = 1\nprint count\nprint "count" // count');
  workspace.importFiles({ 'other.pseudo2': 'var count = 3\nprint count' }); workspace.open('main.pseudo2');
  const symbol = await inspectWorkspaceSymbol(workspace.snapshot(), workspace.source.indexOf('count', 10));
  expect(symbol.definition).toMatchObject({ path: 'main.pseudo2', from: 4, name: 'count' });
  expect(symbol.references).toHaveLength(2);
  const end = workspace.source.indexOf('\nprint "');
  expect((await inspectWorkspaceSymbol(workspace.snapshot(), end)).definition).toEqual(symbol.definition);
  const renamed = await symbol.rename('total');
  expect(renamed.files['main.pseudo2']).toBe('var total = 1\nprint total\nprint "count" // count');
  expect(renamed.files['other.pseudo2']).toBe('var count = 3\nprint count');
});

test('benennt importierte Funktionen in allen tatsächlichen Nutzern um', async () => {
  const workspace = new Pseudo2Workspace('import "lib.pseudo2"\nprint square(3)');
  workspace.importFiles({ 'lib.pseudo2': 'func square(x)\n    return x*x', 'other.pseudo2': 'import "lib.pseudo2"\nprint square(4)' });
  workspace.open('main.pseudo2');
  const symbol = await inspectWorkspaceSymbol(workspace.snapshot(), workspace.source.indexOf('square'));
  expect(symbol.definition.path).toBe('lib.pseudo2');
  expect(symbol.references.map(reference => reference.path).sort()).toEqual(['lib.pseudo2', 'main.pseudo2', 'other.pseudo2']);
  const renamed = await symbol.rename('squared');
  expect(renamed.files['lib.pseudo2']).toContain('func squared(');
  expect(renamed.files['other.pseudo2']).toContain('print squared(4)');
});

test('lehnt doppelte oder reservierte Symbolnamen ab', async () => {
  const workspace = new Pseudo2Workspace('var first = 1\nvar second = 2\nprint first');
  const symbol = await inspectWorkspaceSymbol(workspace.snapshot(), workspace.source.lastIndexOf('first'));
  await expect(symbol.rename('second')).rejects.toThrow();
  await expect(symbol.rename('if')).rejects.toThrow();
  await expect(symbol.rename('kein name')).rejects.toThrow();
  expect(workspace.source).toContain('var first');
});

test('begrenzt Anzeigeoptionen und validiert eigene Tastenfolgen', () => {
  const valid = { fontSize: 18, tabSize: 2, wordWrap: true, bindings: { Suchen: { code: 'KeyF', primary: true, alt: true } } };
  expect(validateEditorSettings(valid)).toEqual(valid);
  expect(() => validateEditorSettings({ ...valid, fontSize: 90 })).toThrow();
  expect(() => validateEditorSettings({ ...valid, tabSize: 3 })).toThrow();
  expect(() => validateEditorSettings({ ...valid, bindings: { Suchen: { code: 'KeyF' } } })).toThrow();
  expect(() => validateEditorSettings({ ...valid, bindings: { Suchen: { code: 'bogus', primary: true } } })).toThrow();
});

test('verweigert Umbenennungen, die durch lokale Namen eine Referenz umlenken', async () => {
  const workspace = new Pseudo2Workspace('var outer = 1\nfunc sample(inner)\n    return outer + inner\nprint sample(2)');
  const symbol = await inspectWorkspaceSymbol(workspace.snapshot(), workspace.source.indexOf('outer'));
  await expect(symbol.rename('inner')).rejects.toThrow();
});

test('unterscheidet Struct-Felder von gleichnamigen freien Variablen', async () => {
  const workspace = new Pseudo2Workspace('struct Box\n    num value\n    get()\n        return this.value\nvar box = new Box\nbox.value = 3\nvar value = 9\nprint box.get()');
  const symbol = await inspectWorkspaceSymbol(workspace.snapshot(), workspace.source.indexOf('box.value') + 4);
  const renamed = await symbol.rename('item');
  expect(renamed.files['main.pseudo2']).toContain('num item');
  expect(renamed.files['main.pseudo2']).toContain('this.item');
  expect(renamed.files['main.pseudo2']).toContain('box.item = 3');
  expect(renamed.files['main.pseudo2']).toContain('var value = 9');
});

test('unabhängige fehlerhafte Dateien verhindern keine Symbolaktion im gültigen Programm', async () => {
  const workspace = new Pseudo2Workspace('var number = 1\nprint number');
  workspace.importFiles({ 'broken.pseudo2': 'var =' }); workspace.open('main.pseudo2');
  const symbol = await inspectWorkspaceSymbol(workspace.snapshot(), workspace.source.lastIndexOf('number'));
  const renamed = await symbol.rename('count');
  expect(renamed.files['main.pseudo2']).toBe('var count = 1\nprint count');
  expect(renamed.files['broken.pseudo2']).toBe('var =');
});

/**
 * @file workspace-isolation.mjs
 * @brief Prueft unabhaengige Programme, Sprachdienste und Debugger je Datei.
 * @author Abdul
 */
import assert from 'node:assert/strict';

/** Fuehrt dieselben Isolationsfaelle in Offline-Editor, Root und Workbench aus. */
export async function checkFileIsolation(page, variant, edit, toggleBreakpoint, originalProject) {
  const standalone = variant === 'standalone';
  const main = 'struct Item\n    num key\n    value()\n        return key\nfunc same(value)\n    return value + 1\nvar x = 10\nvar mainOnly = 100\nvar a = new Item\na.key = same(x)\nprint a.value()';
  const other = 'struct Item\n    string key\n    value()\n        return key\nfunc same(value)\n    return value * 2\nvar x = 3\nvar otherOnly = 200\nvar a = new Item\na.key = "other"\nprint same(x)';
  const project = { format: 'pseudo2-workspace', version: 1, files: {
    'main.pseudo2': main,
    'tasks/other.pseudo2': other,
    'broken.pseudo2': '/* unclosed comment',
    'foreign.pseudo2': 'var foreignValue = missing\nfunc foreignFunction()\n    return 99'
  }, folders: ['tasks'], activeFile: 'main.pseudo2', entryFile: 'foreign.pseudo2' };
  const load = async project => {
    await page.locator('[data-workspace-picker=project]').setInputFiles({
      name: 'independent.pseudo2-workspace.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project))
    });
    await page.getByRole('tab', { name: project.activeFile, exact: true }).waitFor();
    await page.waitForFunction(({ standalone, source }) => standalone
      ? document.querySelector('#source-editor')?.value === source
      : globalThis.monaco.editor.getEditors().some(editor => editor.getModel()?.getLanguageId() === 'pseudo2' && editor.getValue() === source),
    { standalone, source: project.files[project.activeFile] });
  };
  const open = path => page.locator(`.project-tree [data-file-path="${path}"]`).click();
  const run = page.locator('[data-editor-action=run]');
  const runAndExpect = async expected => {
    await run.click();
    await page.waitForFunction(({ selector, expected }) => document.querySelector(selector)?.textContent.trim() === expected,
      { selector: standalone ? '#result-content' : '#exespan', expected });
  };
  const reject = async source => {
    await edit(source); await run.click();
    if (standalone) {
      await page.locator('#source-status.error').waitFor();
      await page.locator('.cm-content .diagnostic-range').filter({ hasText: 'mainOnly' }).first().waitFor();
    } else await page.waitForFunction(() => {
      const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
      return globalThis.monaco.editor.getModelMarkers({ resource: editor.getModel().uri }).some(marker => marker.message.includes('mainOnly'));
    });
  };
  await load(project);
  // Gleiche globale Namen, Funktionen, Structs und Methoden sind kein Konflikt.
  // Selbst ein syntaktisch kaputtes anderes Programm darf diesen Lauf nicht blockieren.
  await runAndExpect('11');
  assert.match(await page.locator('#variable-list').textContent(), /mainOnly/);
  assert.doesNotMatch(await page.locator('#variable-list').textContent(), /otherOnly|foreignValue/);
  await open('tasks/other.pseudo2');
  await runAndExpect('6');
  assert.match(await page.locator('#variable-list').textContent(), /otherOnly/);
  assert.doesNotMatch(await page.locator('#variable-list').textContent(), /mainOnly|foreignValue/);
  // Weder Aufloesung noch Autovervollstaendigung duerfen Bezeichner importieren.
  await reject(other + '\nprint mainOnly');
  const suggest = async () => {
    if (standalone) await page.locator('#source-editor').press('Control+Space');
    else await page.evaluate(() => {
      const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
      const model = editor.getModel(), line = model.getLineCount();
      editor.setPosition({ lineNumber: line, column: model.getLineMaxColumn(line) });
      editor.focus(); editor.trigger('keyboard', 'editor.action.triggerSuggest', {});
    });
  };
  await edit(other + '\nprint oth'); await suggest();
  const suggestions = page.locator(standalone ? '#completion-list' : '.suggest-widget.visible');
  await suggestions.filter({ hasText: 'otherOnly' }).waitFor();
  assert.doesNotMatch(await suggestions.textContent(), /mainOnly|foreignValue|foreignFunction/);
  await page.keyboard.press('Escape');
  await edit(other);
  // Ein fremder Haltepunkt an derselben Zeilennummer darf nicht ins aktive Programm geraten.
  await toggleBreakpoint(11);
  await open('main.pseudo2');
  await page.locator('[data-editor-action=debug]').click(); await page.locator('#debug-start').click();
  await page.locator('#debug-continue:enabled').waitFor(); await page.locator('#debug-continue').click();
  await page.locator('#debug-stop:disabled').waitFor();
  assert.equal(await page.locator('.project-tree [aria-current=true]').getAttribute('data-file-path'), 'main.pseudo2');
  // Ein bewusster Dateireiterwechsel beendet den alten Debug-Kontext.
  await page.locator('#debug-start').click(); await page.locator('#debug-continue:enabled').waitFor();
  await open('tasks/other.pseudo2');
  await page.locator('#debug-stop:disabled').waitFor({ state: 'attached' });
  await runAndExpect('6');
  assert.doesNotMatch(await page.locator('#variable-list').textContent(), /mainOnly/);
  await open('main.pseudo2'); await runAndExpect('11');
  // Auch das Ersetzen des Workspaces bei gleichen Pfaden darf keinen Scope hinterlassen.
  await load({ ...project, files: { 'main.pseudo2': 'var x = 55\nprint x' }, folders: [], entryFile: 'main.pseudo2' });
  await runAndExpect('55');
  await reject('print mainOnly');
  await load(originalProject);
}

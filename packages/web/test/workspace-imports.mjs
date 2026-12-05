/**
 * @file workspace-imports.mjs
 * @brief Prueft explizite Imports einschliesslich dateiuebergreifender Haltepunkte.
 * @author Abdul
 */
import assert from 'node:assert/strict';

export async function checkWorkspaceImports(page, variant, edit, toggleBreakpoint, originalProject) {
  const standalone = variant === 'standalone';
  const main = 'import "lib/math.pseudo2"\nvar answer = double(21)\nprint answer';
  const library = 'func double(value)\n    return value * 2\nprint 999';
  const project = { format: 'pseudo2-workspace', version: 1, files: {
    'main.pseudo2': main, 'lib/math.pseudo2': library,
    'unused.pseudo2': 'func double(value)\n    return missing\nvar answer = 99'
  }, folders: ['lib'], activeFile: 'main.pseudo2', entryFile: 'main.pseudo2' };
  const load = async project => {
    await page.locator('[data-workspace-picker=project]').setInputFiles({
      name: 'imports.pseudo2-workspace.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project))
    });
    await page.getByRole('tab', { name: project.activeFile, exact: true }).waitFor();
    await page.waitForFunction(({ standalone, source }) => standalone
      ? document.querySelector('#source-editor')?.value === source
      : globalThis.monaco.editor.getEditors().some(editor => editor.getModel()?.getLanguageId() === 'pseudo2' && editor.getValue() === source),
    { standalone, source: project.files[project.activeFile] });
  };
  const open = path => page.locator(`.project-tree [data-file-path="${path}"]`).click();
  const run = page.locator('[data-editor-action=run]');
  const output = standalone ? '#result-content' : '#exespan';
  const debugOutput = standalone ? '#result-content' : '#debug-status';
  const waitForText = (selector, text) => page.waitForFunction(({ selector, text }) => document.querySelector(selector)?.textContent.includes(text), { selector, text });
  await load(project);
  await run.click();
  await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '42', output);
  if (!standalone) await page.waitForFunction(() => {
    const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
    return globalThis.monaco.editor.getModelMarkers({ resource: editor.getModel().uri })
      .every(marker => marker.severity !== globalThis.monaco.MarkerSeverity.Error);
  });
  assert.match(await page.locator('#variable-list').textContent(), /answer/);
  assert.doesNotMatch(await page.locator('#variable-list').textContent(), /missing/);
  await edit(main + '\nprint dou');
  if (standalone) await page.locator('#source-editor').press('Control+Space');
  else await page.evaluate(() => {
    const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
    const model = editor.getModel(), line = model.getLineCount();
    editor.setPosition({ lineNumber: line, column: model.getLineMaxColumn(line) });
    editor.focus(); editor.trigger('keyboard', 'editor.action.triggerSuggest', {});
  });
  await page.locator(standalone ? '#completion-list' : '.suggest-widget.visible').filter({ hasText: 'double' }).waitFor();
  await page.keyboard.press('Escape');
  await edit(main);
  await open('lib/math.pseudo2');
  await toggleBreakpoint(2);
  await open('main.pseudo2');
  await page.locator('[data-editor-action=debug]').click();
  await page.locator('#debug-start').click();
  await page.locator('#debug-continue:enabled').waitFor();
  await waitForText(debugOutput, 'main.pseudo2:2');
  await page.locator('#debug-continue').click();
  await waitForText(debugOutput, 'lib/math.pseudo2:2');
  assert.equal(await page.locator('.project-tree [aria-current=true]').getAttribute('data-file-path'), 'lib/math.pseudo2');
  await page.locator('#debug-restart').click();
  await waitForText(debugOutput, 'main.pseudo2:2');
  await page.locator('#debug-continue').click();
  await waitForText(debugOutput, 'lib/math.pseudo2:2');
  await page.locator('#debug-continue').click();
  await page.locator('#debug-stop:disabled').waitFor();
  if (standalone) assert.equal((await page.locator(output).textContent()).trim(), '42');
  await open('lib/math.pseudo2');
  await edit('func double(value)\n    return missing');
  await open('main.pseudo2');
  await run.click();
  await waitForText(output, 'lib/math.pseudo2:2');
  await load(originalProject);
}

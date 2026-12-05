/**
 * @file editor-assistance.mjs
 * @brief Prueft kompakte Parsermeldungen und passende Vorschlaege in allen Webeditoren.
 * @author Abdul
 */
import assert from 'node:assert/strict';

export async function checkEditorAssistance(page, variant, edit, originalSource) {
  const standalone = variant === 'standalone';
  const suggestions = page.locator(standalone ? '#completion-list' : '.suggest-widget.visible');
  const suggest = async () => {
    if (standalone) await page.locator('#source-editor').press('Control+Space');
    else await page.evaluate(() => {
      const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
      const model = editor.getModel(), line = model.getLineCount();
      editor.setPosition({ lineNumber: line, column: model.getLineMaxColumn(line) });
      editor.focus(); editor.trigger('keyboard', 'editor.action.triggerSuggest', {});
    });
  };
  const source = 'struct Item\n    num key\n    value()\n        return key\nvar foreignOnly = 1\nvar item = new Item\nprint item.';
  await edit(source); await suggest();
  await suggestions.filter({ hasText: 'key' }).waitFor();
  assert.match(await suggestions.textContent(), /value/);
  assert.doesNotMatch(await suggestions.textContent(), /foreignOnly|vf_|INT_MAX|requires/);
  await page.keyboard.press('Escape');
  await edit(source + 'va'); await suggest();
  await suggestions.filter({ hasText: 'value' }).waitFor();
  assert.doesNotMatch(await suggestions.textContent(), /key|foreignOnly/);
  await page.keyboard.press('Enter');
  const current = standalone ? await page.locator('#source-editor').inputValue() : await page.evaluate(() =>
    globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').getValue());
  assert.equal(current, source + 'value');
  await edit('//@ requires vf_'); await suggest();
  if (variant === 'workbench') await suggestions.filter({ hasText: 'vf_int' }).waitFor();
  else {
    await page.waitForTimeout(500);
    if (await suggestions.isVisible()) assert.doesNotMatch(await suggestions.textContent(), /vf_|INT_MAX|INT_MIN|requires|ensures/,
      `${variant}: no verification suggestions in the JavaScript editor`);
  }
  await page.keyboard.press('Escape');
  await edit('var value =');
  await page.locator(`[data-editor-action=${standalone ? 'validate' : 'run'}]`).click();
  const output = standalone ? '#result-content' : '#exespan';
  await page.waitForFunction(selector => document.querySelector(selector)?.textContent.includes('Ausdruck erwartet'), output);
  const diagnostic = await page.locator(output).textContent();
  assert.doesNotMatch(diagnostic, /vf_|INT_MAX|INT_MIN|Expecting one of/);
  assert.ok(diagnostic.length < 400, `${variant}: concise expression diagnostic`);
  await edit(originalSource);
}

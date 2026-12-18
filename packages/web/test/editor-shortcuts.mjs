/** Prüft dieselbe VS-Code-Belegung auf Textarea und Monaco im echten Browser. */
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

export async function checkEditorShortcuts(page, variant, edit, originalSource) {
  const standalone = variant === 'standalone';
  const value = () => standalone ? page.locator('#source-editor').inputValue() : page.evaluate(() =>
    globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').getValue());
  const cursor = async (all = false) => {
    if (standalone) await page.locator('#source-editor').evaluate((element, all) => {
      element.focus(); element.setSelectionRange(0, all ? element.value.length : 0);
    }, all);
    else await page.evaluate(all => {
      const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
      editor.focus(); editor.setSelection(all ? editor.getModel().getFullModelRange() : { startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 1 });
    }, all);
  };
  const expectText = async expected => {
    await page.waitForFunction(({ standalone, expected }) => (standalone ? document.querySelector('#source-editor').value
      : globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').getValue()) === expected, { standalone, expected });
  };
  await edit('print 1\nprint 2'); await cursor();
  await page.keyboard.press('Control+Enter'); await expectText('print 1\n\nprint 2');
  await page.keyboard.press('Control+z'); await expectText('print 1\nprint 2');
  await cursor(); await page.keyboard.press('Control+Shift+Enter'); await expectText('\nprint 1\nprint 2');
  await edit('print 1\nprint 2'); await cursor();
  await page.keyboard.press('Alt+ArrowDown'); await expectText('print 2\nprint 1');
  await page.keyboard.press('Shift+Alt+ArrowDown'); await expectText('print 2\nprint 1\nprint 1');
  await page.keyboard.press('Control+Shift+k'); await expectText('print 2\nprint 1');
  await edit('print 1\nprint 2'); await cursor(true);
  await page.keyboard.press('Control+k'); await page.keyboard.press('Control+c'); await expectText('// print 1\n// print 2');
  await page.keyboard.press('Control+k'); await page.keyboard.press('Control+c'); await expectText('// print 1\n// print 2');
  await page.keyboard.press('Control+k'); await page.keyboard.press('Control+u'); await expectText('print 1\nprint 2');
  await cursor(true);
  // Das deutsche # hat denselben Tastencode wie die US-Backslash-Taste.
  const hash = () => page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {
    key: '#', code: 'Backslash', ctrlKey: true, bubbles: true, cancelable: true
  })));
  await hash(); await expectText('// print 1\n// print 2');
  await hash(); await expectText('print 1\nprint 2');
  await page.keyboard.press('Control+/'); await expectText('// print 1\n// print 2');
  await page.keyboard.press('Control+/'); await expectText('print 1\nprint 2');
  if (standalone) assert.equal(await page.locator('.code-editor-pane').count(), 1);
  await edit('print 1'); await cursor(true); await page.keyboard.press('Shift+Alt+a');
  assert.ok((await value()).includes('/*') && (await value()).includes('*/'));
  await edit('print 1\nprint 1'); await cursor(); await page.keyboard.press('Control+h');
  const search = page.locator(standalone ? '.textarea-find' : '.find-widget');
  await search.waitFor();
  if (standalone) {
    await page.getByRole('searchbox', { name: 'Suchen', exact: true }).fill('1');
    await page.getByRole('textbox', { name: 'Ersetzen durch', exact: true }).fill('7');
    await page.getByRole('button', { name: 'Alle Treffer ersetzen', exact: true }).click();
    await expectText('print 7\nprint 7');
    await page.getByRole('button', { name: 'Suche schließen', exact: true }).click();
  } else await page.keyboard.press('Escape');
  if (standalone) await checkTextareaSearch(page, edit, cursor);
  await cursor(); await page.keyboard.press('Control+Shift+p');
  await page.getByRole('dialog', { name: 'Befehlspalette', exact: true }).waitFor();
  await page.getByRole('searchbox', { name: 'Befehl suchen', exact: true }).fill('Zeile darunter');
  assert.equal(await page.getByRole('dialog').getByRole('button', { name: /Bearbeiten: Zeile darunter/ }).count(), 1);
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  await cursor(); await page.keyboard.press('Control+k'); await page.keyboard.press('Control+s');
  const help = page.getByRole('dialog', { name: 'Tastenkürzel', exact: true }); await help.waitFor();
  assert.match(await help.textContent(), /F10/); assert.match(await help.textContent(), /Strg\/Cmd\+F5/);
  assert.match(await help.textContent(), /Strg\/Cmd\+#/);
  await page.keyboard.press('Escape'); await cursor();
  const visible = await page.locator('.project-explorer').isVisible();
  await page.keyboard.press('Control+b'); assert.equal(await page.locator('.project-explorer').isVisible(), !visible);
  await page.keyboard.press('Control+b'); assert.equal(await page.locator('.project-explorer').isVisible(), visible);
  await cursor(); await page.keyboard.press('Control+p');
  await page.getByRole('searchbox', { name: 'Datei suchen', exact: true }).fill('main.pseudo2');
  await page.keyboard.press('Enter');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  await edit('var a = 1\nprint a'); await cursor(); await page.keyboard.press('F9');
  await page.locator(standalone ? '.breakpoint-toggle.active' : '.pseudo2-breakpoint-glyph').waitFor({ state: 'attached' });
  assert.equal(await page.locator(standalone ? '.breakpoint-toggle.active' : '.pseudo2-breakpoint-glyph').count(), 1);
  await page.keyboard.press('F5');
  await page.waitForFunction(() => document.querySelector('#debug-step')?.disabled === false);
  const line = await page.locator(standalone ? '#debug-position' : '#debug-status').textContent();
  await page.keyboard.press('F10');
  await page.waitForFunction(({ selector, line }) => document.querySelector(selector)?.textContent !== line
    && document.querySelector('#debug-step')?.disabled === false, { selector: standalone ? '#debug-position' : '#debug-status', line });
  await page.keyboard.press('Shift+F5');
  await page.waitForFunction(() => document.querySelector('#debug-stop')?.disabled === true);
  await cursor(); await page.keyboard.press('F9');
  await page.keyboard.press('Control+F5');
  await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '1', standalone ? '#result-content' : '#exespan');
  await edit(originalSource);
}

/** Prüft sichtbare Treffer auch ohne Editorfokus und außerhalb des bisherigen Ausschnitts. */
async function checkTextareaSearch(page, edit, cursor) {
  const source = ['print "needle"', ...Array(80).fill('// Abstand'), `print "${'x'.repeat(220)} needle"`, 'print ".*[?]"'].join('\n');
  await edit(source); await cursor(); await page.keyboard.press('Control+f');
  const query = page.getByRole('searchbox', { name: 'Suchen', exact: true });
  const marks = page.locator('.cm-searchMatch');
  const current = page.locator('.cm-searchMatch-selected');
  const status = page.locator('.textarea-find [role=status]');
  const expectCurrent = async (label, text = 'needle') => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await status.textContent(), label);
    assert.equal(await current.count(), 1);
    assert.equal(await current.textContent(), text);
    assert.equal(await page.locator('#source-editor').evaluate(element => element.value.slice(element.selectionStart, element.selectionEnd)), text);
    const geometry = await page.locator('#source-editor').evaluate(editor => {
      const marker = document.querySelector('.cm-searchMatch-selected').getBoundingClientRect();
      const viewport = document.querySelector('.code-editor-pane.active .cm-scroller').getBoundingClientRect();
      const style = getComputedStyle(document.querySelector('.cm-searchMatch-selected'));
      const toolbar = document.querySelector('.textarea-find').getBoundingClientRect();
      return { visible: marker.left >= viewport.left && marker.right <= viewport.right
          && marker.top >= viewport.top && marker.bottom <= viewport.bottom
          && (marker.right <= toolbar.left || marker.left >= toolbar.right || marker.top >= toolbar.bottom),
        aligned: marker.width > 0 && marker.height > 0,
        background: style.backgroundColor, outline: style.outlineStyle, marker: marker.toJSON(), viewport: viewport.toJSON() };
    });
    assert.equal(geometry.visible, true, `Der aktuelle Treffer liegt im sichtbaren Codebereich: ${JSON.stringify(geometry)}`);
    assert.equal(geometry.aligned, true, `Suchmarkierung und Syntaxebene liegen genau übereinander: ${JSON.stringify(geometry)}`);
    assert.notEqual(geometry.background, 'rgba(0, 0, 0, 0)');
    assert.equal(geometry.outline, 'solid');
  };
  await query.fill('needle');
  await expectCurrent('1 von 2');
  assert.equal(await query.evaluate(element => element === document.activeElement), true);
  await page.waitForTimeout(600); await expectCurrent('1 von 2');
  await page.getByRole('button', { name: 'Nächster Treffer', exact: true }).click();
  await expectCurrent('2 von 2');
  assert.equal(await page.locator('.code-editor-pane.active .cm-scroller').evaluate(element => element.scrollTop > 0 && element.scrollLeft > 0), true);
  await query.focus(); await page.keyboard.press('F3'); await expectCurrent('1 von 2');
  await page.keyboard.press('Shift+F3'); await expectCurrent('2 von 2');
  await page.keyboard.press('Enter'); await expectCurrent('1 von 2');
  await page.keyboard.press('Shift+Enter'); await expectCurrent('2 von 2');
  await page.getByRole('button', { name: 'Vorheriger Treffer', exact: true }).click(); await expectCurrent('1 von 2');
  await page.getByRole('button', { name: 'Dunkles Design', exact: true }).click();
  await expectCurrent('1 von 2');
  if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, 'standalone-search-dark.png') });
  await page.getByRole('button', { name: 'Dunkles Design', exact: true }).click();
  if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, 'standalone-search-light.png') });
  await page.setViewportSize({ width: 540, height: 828 });
  await page.waitForTimeout(100); await expectCurrent('1 von 2');
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.waitForTimeout(100); await expectCurrent('1 von 2');
  await query.fill('nicht vorhanden');
  assert.equal(await marks.count(), 0); assert.equal(await status.textContent(), 'Keine Treffer');
  await query.fill('.*[?]'); assert.equal(await marks.count(), 1); await expectCurrent('1 von 1', '.*[?]');
  await query.fill(''); assert.equal(await marks.count(), 0); assert.equal(await status.textContent(), '');
  await query.fill('needle'); await page.keyboard.press('Escape');
  assert.equal(await page.locator('.textarea-find').count(), 0);
  await page.keyboard.press('F3'); await expectCurrent('2 von 2');
  await page.getByRole('button', { name: 'Suche schließen', exact: true }).click();
  await edit('print "needle"'); await cursor(); await page.keyboard.press('Control+h');
  await query.fill('needle');
  await page.getByRole('textbox', { name: 'Ersetzen durch', exact: true }).fill('gefunden');
  await page.getByRole('button', { name: 'Treffer ersetzen', exact: true }).click();
  assert.equal(await page.locator('#source-editor').inputValue(), 'print "gefunden"');
  assert.equal(await marks.count(), 0); assert.equal(await status.textContent(), 'Keine Treffer');
  await query.fill('gefunden'); await expectCurrent('1 von 1', 'gefunden');
  // Ein Dateiwechsel setzt den Inhalt direkt und löst kein Textarea-input aus.
  const activeFile = await page.locator('.project-tabs [role=tab][aria-selected=true]').getAttribute('aria-label');
  await page.locator('.project-tabs [role=tab][aria-selected=false]').first().click();
  assert.equal(await marks.count(), 0); assert.equal(await status.textContent(), 'Keine Treffer');
  await page.getByRole('tab', { name: activeFile, exact: true }).click();
  assert.equal(await marks.count(), 1); await expectCurrent('1 von 1', 'gefunden');
  await page.getByRole('button', { name: 'Suche schließen', exact: true }).click();
}

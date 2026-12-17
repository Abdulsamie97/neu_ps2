/**
 * @file diagnostic-hover.mjs
 * @brief Prueft quelltextnahe Diagnosetooltips in den drei Webeditoren.
 * @author Abdul
 */
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

/** Prueft echte Mausereignisse, Tastaturzugriff und ungueltig gewordene Meldungen. */
export async function checkDiagnosticHover(page, variant, edit) {
  const standalone = variant === 'standalone';
  const tooltip = page.locator(standalone ? '#editor-diagnostic' : '.monaco-hover').filter({ visible: true });
  const analyze = async source => {
    await edit(source);
    await page.locator(`[data-editor-action=${standalone ? 'validate' : 'run'}]`).click();
    if (standalone) await page.locator('#source-status.error, #source-status.success').waitFor();
    else await page.waitForFunction(() => globalThis.monaco.editor.getModelMarkers({}).length > 0);
  };
  const markerPoint = async token => page.evaluate(({ token, standalone }) => {
    if (standalone) {
      const marker = [...document.querySelectorAll('.cm-content .diagnostic-range')].find(element => element.textContent.includes(token));
      const bounds = document.querySelector('#source-editor').getBoundingClientRect();
      const rect = [...marker.getClientRects()].find(rect => rect.bottom > bounds.top && rect.top < bounds.bottom);
      return { x: Math.max(rect.left, bounds.left) + 3, y: (rect.top + rect.bottom) / 2 };
    }
    const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
    const model = editor.getModel();
    const position = model.getPositionAt(model.getValue().indexOf(token) + 2);
    const point = editor.getScrolledVisiblePosition(position);
    const bounds = editor.getDomNode().getBoundingClientRect();
    return { x: bounds.left + point.left, y: bounds.top + point.top + point.height / 2 };
  }, { token, standalone });
  const hover = async (token, expectedText = token) => {
    const point = await markerPoint(token);
    await page.mouse.move(point.x, point.y);
    await tooltip.waitFor();
    assert.ok((await tooltip.textContent()).includes(expectedText), `${variant}: diagnostic for ${token}`);
    return point;
  };
  await analyze('print unknownFirst\nprint unknownSecond\nprint 1');
  assert.equal(await tooltip.count(), 0, `${variant}: no permanent error banner`);
  const first = await hover('unknownFirst');
  assert.ok(!(await tooltip.textContent()).includes('unknownSecond'));
  if (!standalone) {
    await page.mouse.move(0, 0);
    await tooltip.waitFor({ state: 'hidden' });
    await hover('unknownSecond');
    await edit('print 1');
    return;
  }
  const popup = page.locator('#editor-diagnostic');
  const editor = page.locator('#source-editor');
  const settleLayout = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const scroll = async (axis, value) => {
    await page.locator('.code-editor-pane.active .cm-scroller').evaluate((element, { axis, value }) => {
      element[axis] = value === 'end' ? (axis === 'scrollTop' ? element.scrollHeight : element.scrollWidth) : value;
    }, { axis, value });
    await settleLayout();
  };
  const assertContained = async () => {
    const rect = await popup.boundingBox();
    const bounds = await page.locator('.editor-stack').boundingBox();
    assert.ok(rect.x >= bounds.x && rect.x + rect.width <= bounds.x + bounds.width + 1);
    assert.ok(rect.y >= bounds.y && rect.y + rect.height <= bounds.y + bounds.height + 1);
    assert.equal(await popup.evaluate(element => getComputedStyle(element).textOverflow), 'clip');
    assert.ok(await popup.evaluate(element => element.scrollWidth <= element.clientWidth + 1));
  };
  assert.equal(await popup.getAttribute('role'), 'tooltip');
  assert.ok(Math.abs((await popup.boundingBox()).y - first.y) < 30, 'Tooltip next to source, not at bottom');
  await assertContained();
  await popup.hover();
  await page.waitForTimeout(200);
  assert.equal(await popup.isVisible(), true, 'Tooltip remains readable when hovered');
  await page.keyboard.press('Escape');
  await popup.waitFor({ state: 'hidden' });
  await hover('unknownSecond');
  assert.match(await page.locator('#editor-diagnostic-location').textContent(), /Zeile 2,/);
  assert.ok(!(await popup.textContent()).includes('unknownFirst'));
  const editorBounds = await editor.boundingBox();
  await page.mouse.move(editorBounds.x + 2, editorBounds.y + 2);
  await popup.waitFor({ state: 'hidden' });
  const caret = async token => {
    await editor.evaluate((element, token) => {
      element.focus();
      const offset = element.value.indexOf(token) - 1;
      element.setSelectionRange(offset, offset);
    }, token);
    await page.keyboard.press('ArrowRight');
  };
  await caret('unknownFirst');
  await popup.waitFor();
  assert.equal(await editor.getAttribute('aria-describedby'), 'editor-diagnostic');
  await page.keyboard.press('Escape');
  assert.equal(await popup.isVisible(), false);
  await page.keyboard.press('ArrowRight');
  await popup.waitFor();
  await page.locator('#editor-diagnostic-text').dblclick();
  assert.equal(await popup.isVisible(), true, 'Diagnostic text remains selectable');
  assert.ok((await page.evaluate(() => getSelection().toString())).length > 0);
  await caret('print 1');
  assert.equal(await popup.isVisible(), false, 'No unrelated fallback diagnostic');
  await hover('unknownFirst');
  await edit('print 1');
  assert.equal(await popup.isVisible(), false, 'Editing invalidates visible diagnostic');
  assert.equal(await editor.getAttribute('aria-describedby'), null);
  assert.equal(await page.locator('.diagnostic-range').count(), 0);
  await analyze('var x =');
  await hover('=', '');
  await assertContained();
  await analyze('func sample()\n    return 1\n    print 2\n    return 2\nprint sample()');
  await page.locator('.cm-content .diagnostic-warning').first().waitFor();
  const warning = await markerPoint('print');
  await page.mouse.move(warning.x, warning.y);
  await popup.waitFor();
  assert.equal(await page.locator('#editor-diagnostic-kind').textContent(), 'Warnung');
  assert.match(await popup.textContent(), /nicht erreichbar/);
  // Viele Zeichen erzwingen mehrzeilige Meldungen, auch auf kleinen Bildschirmen.
  const longName = 'missing_' + 'veryLongName'.repeat(12);
  await analyze(`print ${longName}`);
  for (const width of [1440, 600, 375, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await settleLayout();
    await page.mouse.move(0, 0);
    await hover(longName);
    await assertContained();
    assert.ok((await page.locator('#editor-diagnostic-text').textContent()).includes(longName));
    if (process.env.PSEUDO2_SCREENSHOT_DIR) {
      await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-diagnostic-${width}.png`) });
    }
  }
  await analyze(`${'print 1\n'.repeat(70)}print bottomUnknown`);
  await scroll('scrollTop', 'end');
  await hover('bottomUnknown');
  await assertContained();
  const bottom = await markerPoint('bottomUnknown');
  assert.ok((await popup.boundingBox()).y < bottom.y, 'Tooltip flips above source at bottom edge');
  await scroll('scrollTop', 0);
  assert.equal(await popup.isVisible(), false, 'Scrolling hides stale tooltip');
  await analyze(`print ${'1 + '.repeat(100)}rightUnknown`);
  await scroll('scrollLeft', 'end');
  await hover('rightUnknown');
  await assertContained();
  await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').click();
  assert.equal(await popup.isVisible(), false, 'File switch removes old tooltip');
  await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
  await edit('print 1');
}

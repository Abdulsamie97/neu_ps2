/** Prüft Farbwechsel, Menüs und gespeicherte Auswahl in allen Webeditionen. */
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

export async function checkEditorTheme(page, variant, reload) {
  const toggle = page.getByRole('button', { name: 'Dunkles Design', exact: true });
  const editorSurface = variant === 'standalone' ? '.editor-stack' : '.monaco-editor';
  const resultSurface = variant === 'standalone' ? '#result-content' : '#exespan';
  const source = () => variant === 'standalone' ? page.locator('#source-editor').inputValue()
    : page.evaluate(() => globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').getValue());
  const before = await source();
  const assertColors = async dark => {
    await page.waitForFunction(({ editorSurface, dark }) => {
      const element = document.querySelector(editorSurface);
      return element && getComputedStyle(element).backgroundColor === (dark ? 'rgb(31, 31, 31)' : 'rgb(255, 255, 255)');
    }, { editorSurface, dark });
    assert.equal(await toggle.getAttribute('aria-pressed'), String(dark));
    if (variant === 'standalone') assert.equal(await page.locator('.editor-stack').evaluate(element =>
      getComputedStyle(element).getPropertyValue('--ps2-number').trim()), dark ? '#b5cea8' : '#0059a8');
    for (const selector of [resultSurface, '.project-explorer', '.editor-header', '.editor-statusbar']) {
      const colors = await page.locator(selector).evaluate(element => {
        const style = getComputedStyle(element);
        return { background: style.backgroundColor, foreground: style.color };
      });
      const channels = colors.background.match(/\d+/g).slice(0, 3).map(Number);
      const darkSurface = dark || selector !== '.editor-statusbar';
      assert.ok(darkSurface ? channels.every(value => value < 60) : channels.every(value => value > 230), `${variant}: ${selector} folgt dem Design: ${JSON.stringify(colors)}`);
      assert.notEqual(colors.background, colors.foreground);
    }
    assert.equal(await source(), before, 'Ein Designwechsel verändert keinen Quelltext.');
  };
  await assertColors(false);
  await toggle.click();
  await assertColors(true);
  await page.getByRole('menubar').getByRole('menuitem', { name: 'Ansicht', exact: true }).click();
  const menu = page.getByRole('menu', { name: 'Ansicht', exact: true });
  assert.equal(await menu.getByRole('menuitemcheckbox', { name: 'Dunkles Design', exact: true }).getAttribute('aria-checked'), 'true');
  assert.equal(await menu.getByRole('menuitemcheckbox', { name: 'Helles Design', exact: true }).getAttribute('aria-checked'), 'false');
  await page.keyboard.press('Escape');
  if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-theme-dark.png`) });
  await reload();
  if (variant === 'workbench') await page.locator('#button-start').click();
  await page.locator('.project-explorer').waitFor();
  await assertColors(true);
  await page.getByRole('menubar').getByRole('menuitem', { name: 'Ansicht', exact: true }).click();
  await page.getByRole('menu', { name: 'Ansicht', exact: true }).getByRole('menuitemcheckbox', { name: 'Helles Design', exact: true }).click();
  await assertColors(false);
  if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-theme-light.png`) });
  await page.setViewportSize({ width: 540, height: 828 });
  await toggle.click(); await assertColors(true);
  const box = await toggle.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 540, 'Der Designbutton bleibt auf schmalen Bildschirmen sichtbar.');
  if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-theme-dark-mobile.png`) });
  await toggle.click();
  await page.setViewportSize({ width: 1440, height: 960 });
}

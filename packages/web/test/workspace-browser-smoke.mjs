/**
 * @file workspace-browser-smoke.mjs
 * @brief Prueft Mehrdatei-Projekte in Root, Workbench und Offline-Bundle im echten Browser.
 * @author Abdul
 */
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PSEUDO2_VERSION } from '../../language/out/version.js';
import { checkDiagnosticHover } from './diagnostic-hover.mjs';
import { checkFileIsolation } from './workspace-isolation.mjs';
import { checkWorkspaceImports } from './workspace-imports.mjs';
import { checkEditorAssistance } from './editor-assistance.mjs';
import { checkEditorTheme } from './editor-theme.mjs';
import { checkEditorShortcuts } from './editor-shortcuts.mjs';

const { chromium } = await import(process.env.PSEUDO2_PLAYWRIGHT_MODULE ?? 'playwright');
const root = resolve(import.meta.dirname, '../../..');
const browser = await chromium.launch({ headless: true, ...(process.env.PSEUDO2_CHROME ? { executablePath: process.env.PSEUDO2_CHROME } : {}) });
const project = JSON.parse(await readFile(resolve(root, 'examples/multi-file.pseudo2-workspace.json'), 'utf8'));
// Die andere Datei bleibt ein eigenstaendiges Programm, auch mit eigenem Demo.
project.files['lib/math.pseudo2'] += '\nprint 999';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.ttf': 'font/ttf' };
if (process.env.PSEUDO2_SCREENSHOT_DIR) await mkdir(process.env.PSEUDO2_SCREENSHOT_DIR, { recursive: true });

try {
  for (const variant of process.env.PSEUDO2_TEST_VARIANT ? [process.env.PSEUDO2_TEST_VARIANT] : ['standalone', 'root', 'workbench']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    await context.addInitScript(() => { globalThis.MonacoEnvironment = { globalAPI: true }; });
    await context.route('https://pseudo2.test/**', async route => {
      const pathname = new URL(route.request().url()).pathname;
      const relative = pathname === '/' ? 'index.html' : pathname === '/pseudo2-workbench' ? 'packages/web/pseudo2-workbench.html' : pathname.slice(1);
      const file = resolve(root, 'dist', relative);
      if (!file.startsWith(resolve(root, 'dist') + sep)) return route.abort();
      try { await route.fulfill({ body: await readFile(file), contentType: mime[extname(file)] ?? 'application/octet-stream', headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' } }); }
      catch { await route.fulfill({ status: 404, body: 'Not found' }); }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15_000);
    page.setDefaultNavigationTimeout(30_000);
    const errors = [];
    let phase = 'start';
    page.on('pageerror', error => { errors.push(error.message); console.error(`${variant} [${phase}]: ${error.stack ?? error.message}`); });
    let reloadCount = 0;
    const reload = async () => {
      phase = `reload ${++reloadCount}`;
      await page.reload();
      phase = `after ${phase}`;
    };
    page.on('dialog', dialog => dialog.accept());
    await page.goto(variant === 'standalone' ? pathToFileURL(resolve(root, `packages/standalone-web/dist/pseudo2-Editor_V-${PSEUDO2_VERSION}.html`)).href : `https://pseudo2.test/${variant === 'workbench' ? 'pseudo2-workbench' : ''}`);
    if (variant === 'workbench') {
      await page.waitForFunction(version => document.querySelector('#language-version')?.textContent.includes(version), PSEUDO2_VERSION);
      assert.equal(await page.locator('.editor-titlebar .editor-logo').count(), 1);
      await page.locator('#button-start').click();
    }
    await page.locator('.project-explorer').waitFor();
    // Alle Editionen verwenden dieselbe platzsparende Kopfzeile ohne doppelte Versionsanzeige.
    const assertHeader = async () => {
      assert.equal(await page.locator('.editor-header').count(), 1);
      assert.equal(await page.locator('.editor-titlebar').count(), 1);
      assert.equal(await page.locator('.editor-titlebar .editor-logo').count(), 1);
      assert.equal(await page.locator('#language-version').count(), 1);
      assert.equal(await page.locator('.toolbar .brand').count(), 0);
      assert.equal(await page.locator('.editor-titlebar [role=menubar]').count(), 1);
      assert.equal(await page.locator('.editor-header #language-version').count(), 0);
      assert.equal(await page.locator('.editor-statusbar #language-version').textContent(), `v${PSEUDO2_VERSION}`);
      assert.equal(await page.locator('.editor-header > .toolbar').count(), 1);
      const header = await page.locator('.editor-titlebar').boundingBox();
      const frame = await page.locator('.editor-header').boundingBox();
      const toolbar = await page.locator('.toolbar').boundingBox();
      assert.ok(header.height <= 32, `${variant}: compact titlebar`);
      const inline = Math.abs(toolbar.y - header.y) <= 2;
      if (inline) assert.ok(toolbar.x >= header.x + header.width, `${variant}: actions beside menu without overlap`);
      else assert.ok(toolbar.y >= header.y + header.height - 1, `${variant}: actions wrap below menu`);
      if (page.viewportSize().width >= 1440) {
        assert.ok(inline, `${variant}: one header row on desktop`);
        assert.ok(frame.height <= 38, `${variant}: compact desktop header`);
      }
      if (page.viewportSize().width <= 600) assert.equal(inline, false, `${variant}: wrapped header in narrow window`);
      const workspace = await page.locator('main').boundingBox();
      assert.ok(workspace.y >= frame.y + frame.height - 1, `${variant}: header must not overlap workspace`);
      const version = await page.locator('#language-version').boundingBox();
      const footer = await page.locator('.editor-statusbar').boundingBox();
      assert.ok(version.x >= 0 && version.x + version.width <= page.viewportSize().width, `${variant}: visible version`);
      assert.ok(Math.abs(version.x + version.width - (footer.x + footer.width - 12)) <= 2, `${variant}: version right-aligned in status bar`);
      assert.ok(version.y >= page.viewportSize().height - 40 && version.y + version.height <= page.viewportSize().height, `${variant}: version at bottom of viewport`);
      const actions = page.locator('.toolbar-actions > .editor-action');
      assert.equal(await actions.count(), variant === 'standalone' ? 7 : 3);
      for (const button of await actions.all()) {
        const label = await button.getAttribute('aria-label');
        assert.ok(label, `${variant}: accessible icon name`);
        assert.ok((await button.getAttribute('title')).startsWith(label), `${variant}: descriptive tooltip`);
        assert.equal(await button.locator(':scope > [aria-hidden=true]').count(), 1);
        assert.equal(await button.evaluate(element => [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim())), false);
        const rect = await button.boundingBox();
        assert.equal(rect.width, 32); assert.equal(rect.height, 30);
        assert.equal(await button.evaluate(element => {
          const rect = element.getBoundingClientRect();
          return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)?.closest('button') === element;
        }), true, `${variant}: icon receives pointer clicks`);
        const glyph = button.locator('.editor-action-codicon');
        if (await glyph.count()) assert.equal(await glyph.evaluate(icon => getComputedStyle(icon).fontSize), '20px');
        const action = await button.getAttribute('data-editor-action');
        if (action === 'validate' || action === 'generate') {
          const drawing = button.locator('svg.editor-action-drawing');
          assert.equal(await drawing.count(), 1, `${variant}: ${action} uses its own drawing`);
          assert.equal(await glyph.count(), 0, `${variant}: no overlapping font symbols`);
          assert.equal(await drawing.locator('path').count(), action === 'validate' ? 2 : 3);
          assert.equal(await drawing.evaluate(svg => [...svg.children].every(path => {
            const box = path.getBBox(), stroke = Number.parseFloat(getComputedStyle(path).strokeWidth) / 2;
            return box.width > 0 && box.height > 0 && box.x >= stroke && box.y >= stroke
              && box.x + box.width + stroke <= 24 && box.y + box.height + stroke <= 24;
          })), true, `${variant}: complete ${action} contours inside the icon`);
          if (action === 'validate') assert.equal(await drawing.locator('path').last().evaluate(path => getComputedStyle(path).stroke), 'rgb(78, 203, 70)');
        }
      }
      for (const name of ['run', 'debug']) assert.equal(await page.locator(`[data-editor-action=${name}] > .editor-action-icon`).evaluate(icon => getComputedStyle(icon).color), 'rgb(78, 203, 70)');
    };
    await assertHeader();
    phase = 'Hell-/Dunkel-Design';
    await checkEditorTheme(page, variant, reload);
    phase = 'German editor labels';
    const localizedMenuBar = page.getByRole('menubar');
    for (const [menuName, labels] of [
      ['Datei', ['Neue Datei', 'Neuer Ordner', 'Dateien \u00f6ffnen', 'Ordner \u00f6ffnen', 'Workspace \u00f6ffnen', 'Editor schlie\u00dfen']],
      ['Bearbeiten', ['R\u00fcckg\u00e4ngig', 'Einf\u00fcgen']],
      ['Gehe zu', ['Zeile']],
      ['Ausf\u00fchren', ['Ausf\u00fchren']]
    ]) {
      await localizedMenuBar.getByRole('menuitem', { name: menuName, exact: true }).click();
      const menu = page.getByRole('menu', { name: menuName, exact: true });
      for (const label of labels) assert.equal(await menu.getByRole('menuitem', { name: label, exact: true }).count(), 1);
      for (const item of await menu.getByRole('menuitem').all()) assert.doesNotMatch(await item.getAttribute('aria-label'), /(?:\.{3}|\u2026)$/);
      await page.keyboard.press('Escape');
    }
    for (const [label, expectedText] of [
      ['\u00dcber Editor und Pseudo2', 'Typpr\u00fcfung'],
      ['Tastenk\u00fcrzel', 'Autovervollst\u00e4ndigung']
    ]) {
      await localizedMenuBar.getByRole('menuitem', { name: 'Hilfe', exact: true }).click();
      await page.getByRole('menu', { name: 'Hilfe', exact: true }).getByRole('menuitem', { name: label, exact: true }).click();
      const dialog = page.getByRole('dialog', { name: label, exact: true });
      assert.ok((await dialog.textContent()).includes(expectedText), `${variant}: umlauts in help`);
      await dialog.getByRole('button', { name: 'Schlie\u00dfen', exact: true }).click();
    }
    assert.equal(await page.locator('#debug-over').textContent(), 'Dar\u00fcber');
    assert.ok((await page.locator('#debug-over').getAttribute('title')).includes('ausf\u00fchren'));
    const logo = page.getByRole('img', { name: 'Pseudo2', exact: true });
    const brandTooltip = page.getByRole('tooltip', { name: /Pseudo2/ });
    await logo.hover();
    await brandTooltip.waitFor();
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-header-tooltip.png`) });
    await page.mouse.move(0, 100);
    await logo.focus();
    await brandTooltip.waitFor();
    await page.keyboard.press('Tab');
    await brandTooltip.waitFor({ state: 'hidden' });
    // Die JSON-Huelle darf groesser als 2 MB sein, solange jede Quelldatei das Limit einhaelt.
    const largeProject = { ...project, files: {
      'main.pseudo2': '// ' + 'a'.repeat(1_050_000) + '\nprint 1',
      'large-library.pseudo2': '// ' + 'b'.repeat(1_050_000) + '\nfunc largeHelper()\n    return 2'
    }, folders: [], activeFile: 'main.pseudo2', entryFile: 'main.pseudo2' };
    await page.locator('[data-workspace-picker=project]').setInputFiles({ name: 'large.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(largeProject)) });
    await page.locator('.project-tree [data-file-path="large-library.pseudo2"]').waitFor();
    assert.equal(await page.locator('.project-status').textContent(), '');
    const oversizedProject = { ...largeProject, files: { 'main.pseudo2': 'x'.repeat(2_000_001) } };
    await page.locator('[data-workspace-picker=project]').setInputFiles({ name: 'oversized.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(oversizedProject)) });
    await page.waitForFunction(() => document.querySelector('.project-status')?.textContent.includes('2 MB je Datei'));
    assert.equal(await page.locator('.project-tree [data-file-path="large-library.pseudo2"]').count(), 1);
    await page.locator('[data-workspace-picker=project]').setInputFiles({ name: 'test.pseudo2-workspace.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project)) });
    await page.locator('.project-tabs [role=tab]').filter({ hasText: 'main.pseudo2' }).waitFor();
    for (const target of [page.getByRole('button', { name: 'Workspace auf- oder zuklappen', exact: true }), page.locator('.project-tree [data-file-path="main.pseudo2"]')]) {
      await target.click({ button: 'right' });
      const popup = page.locator('.project-menu[role=menu]');
      for (const label of ['Neue Datei', 'Neuer Ordner', 'Dateien \u00f6ffnen', 'Ordner \u00f6ffnen', 'Workspace \u00f6ffnen']) {
        assert.equal(await popup.getByRole('menuitem', { name: label, exact: true }).count(), 1);
      }
      for (const label of await popup.locator('button').allTextContents()) assert.doesNotMatch(label, /(?:\.{3}|\u2026)$/);
      await page.keyboard.press('Escape');
    }
    const explorer = page.locator('.project-explorer');
    const explorerToggle = page.getByRole('button', { name: 'Explorer ein-/ausblenden', exact: true });
    const codePane = page.locator('.project-editor-content');
    const shownWidth = (await codePane.boundingBox()).width;
    await explorerToggle.click();
    assert.equal(await explorer.isVisible(), false);
    assert.ok((await codePane.boundingBox()).width > shownWidth + 100);
    await explorerToggle.click();
    const rootToggle = page.getByRole('button', { name: 'Workspace auf- oder zuklappen', exact: true });
    await rootToggle.click();
    assert.equal(await page.locator('.project-tree').isVisible(), false);
    await rootToggle.click();
    const drag = async (locator, dx, dy = 0) => {
      const rect = await locator.boundingBox();
      assert.ok(rect, 'resize handle must be visible');
      await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
      await page.mouse.down();
      await page.mouse.move(rect.x + rect.width / 2 + dx, rect.y + rect.height / 2 + dy, { steps: 5 });
      await page.mouse.up();
    };
    const explorerWidth = (await explorer.boundingBox()).width;
    await drag(page.locator('[data-explorer-splitter]'), 35);
    assert.ok((await explorer.boundingBox()).width > explorerWidth + 25);
    const editorPane = page.locator('.pane-layout > .editor-pane');
    const originalEditorWidth = (await editorPane.boundingBox()).width;
    await drag(page.locator('.pane-layout > [data-pane-boundary="0"]'), 45);
    assert.ok((await editorPane.boundingBox()).width > originalEditorWidth + 30);
    const beforeKeyboard = (await editorPane.boundingBox()).width;
    await page.locator('.pane-layout > [data-pane-boundary="0"]').press('ArrowRight');
    assert.ok((await editorPane.boundingBox()).width > beforeKeyboard + 10);
    if (variant === 'standalone') {
      const variables = page.locator('.variables-pane');
      const before = (await variables.boundingBox()).width;
      await drag(page.locator('.pane-layout > [data-pane-boundary="1"]'), -25);
      assert.ok((await variables.boundingBox()).width > before + 15);
    }
    const edit = async source => {
      if (variant === 'standalone') await page.locator('#source-editor').fill(source);
      else await page.evaluate(source => globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').setValue(source), source);
    };
    phase = 'diagnostic hover';
    await checkDiagnosticHover(page, variant, edit);
    if (process.env.PSEUDO2_DIAGNOSTICS_ONLY) {
      assert.deepEqual(errors, [], `${variant}: diagnostic browser errors`);
      console.log(`${variant}: diagnostic hover passed`);
      await context.close(); continue;
    }
    await edit(project.files['main.pseudo2']);
    phase = 'VS-Code-Tastenkürzel';
    await checkEditorShortcuts(page, variant, edit, project.files['main.pseudo2']);
    const run = page.locator(variant === 'standalone' ? '#run-button' : '#button-execute');
    const output = page.locator(variant === 'standalone' ? '#result-content' : '#exespan');
    const currentSource = async () => variant === 'standalone' ? page.locator('#source-editor').inputValue()
      : page.evaluate(() => globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').getValue());
    const fileAction = async (path, action, tab = false) => {
      phase = `${action} ${path}`;
      await page.locator(tab ? `.project-tab[data-tab-path="${path}"]` : `.project-tree [data-file-path="${path}"]`).click({ button: 'right' });
      await page.getByRole('menuitem', { name: action, exact: true }).click();
    };
    const toggleBreakpoint = async line => {
      if (variant === 'standalone') await page.locator(`[data-breakpoint-line="${line}"]`).click();
      else {
        const gutter = await page.evaluate(line => {
          const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
          const rect = editor.getDomNode().getBoundingClientRect();
          const info = editor.getLayoutInfo();
          const position = editor.getScrolledVisiblePosition({ lineNumber: line, column: 1 });
          return { x: rect.x + info.glyphMarginLeft + info.glyphMarginWidth / 2, y: rect.y + position.top + position.height / 2 };
        }, line);
        await page.mouse.click(gutter.x, gutter.y);
      }
    };
    const resultPane = page.locator('.pane-layout > .result-pane, .pane-layout > .output-pane');
    const collapseResult = page.locator('[data-pane-toggle="result"]');
    const restoreResult = page.getByRole('button', { name: 'Ergebnis aufklappen', exact: true });
    const collapseOutput = async () => {
      await collapseResult.click();
      assert.equal(await resultPane.isVisible(), false);
    };
    phase = 'contextual editor assistance';
    await checkEditorAssistance(page, variant, edit, project.files['main.pseudo2']);
    if (process.env.PSEUDO2_ASSISTANCE_ONLY) {
      assert.deepEqual(errors, [], `${variant}: assistance browser errors`);
      console.log(`${variant}: contextual completions, JavaScript/VeriFast separation and compact parser diagnostics passed`);
      await context.close(); continue;
    }
    phase = 'independent workspace files';
    await checkFileIsolation(page, variant, edit, toggleBreakpoint, project);
    if (process.env.PSEUDO2_ISOLATION_ONLY) {
      assert.deepEqual(errors, [], `${variant}: isolation browser errors`);
      console.log(`${variant}: independent file validation, execution, completions, variables and debugging passed`);
      await context.close(); continue;
    }
    phase = 'explicit workspace imports';
    await checkWorkspaceImports(page, variant, edit, toggleBreakpoint, project);
    if (process.env.PSEUDO2_IMPORTS_ONLY) {
      assert.deepEqual(errors, [], `${variant}: import browser errors`);
      console.log(`${variant}: imports, execution, completions, diagnostics and cross-file debugging passed`);
      await context.close(); continue;
    }
    phase = 'conditional operator';
    await edit(`var count = 0
func next()
    count += 1
    return 7
func forbidden()
    throw "Ungewaehlter Zweig wurde ausgef\u00fchrt"
    return 0
var chosen = true ? next() : forbidden()
print chosen
print count`);
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '7\n1', variant === 'standalone' ? '#result-content' : '#exespan');
    await page.locator('[data-editor-action=debug]').click();
    await page.locator('#debug-start').click();
    await page.locator('#debug-continue:enabled').waitFor();
    await page.locator('#debug-continue').click();
    await page.locator('#debug-stop:disabled').waitFor();
    await edit(project.files['main.pseudo2']);
    phase = 'toolbar actions';
    // Jede Programmaktion muss auch bei zugeklappter Ausgabe eine sichtbare Rueckmeldung geben.
    if (variant === 'standalone') {
      await collapseOutput();
      await page.locator('.toolbar-actions').getByRole('button', { name: 'Validieren', exact: true }).click();
      await resultPane.waitFor();
      await page.waitForFunction(() => document.querySelector('[data-result-tab=diagnostics]')?.classList.contains('active'));
      assert.equal(await output.textContent(), 'Keine Fehler oder Warnungen.');
      await collapseOutput();
      await page.locator('.toolbar-actions').getByRole('button', { name: 'Generieren', exact: true }).click();
      await resultPane.waitFor();
      await page.waitForFunction(() => document.querySelector('[data-result-tab=javascript]')?.classList.contains('active'));
      assert.match(await output.textContent(), /console/);
      await collapseOutput();
      await page.locator('.toolbar-actions').getByRole('button', { name: 'Pretty Print', exact: true }).click();
      await resultPane.waitFor();
      await page.waitForFunction(() => document.querySelector('[data-result-tab=pretty]')?.classList.contains('active'));
      assert.match(await output.textContent(), /print/);
      assert.equal(await currentSource(), project.files['main.pseudo2']);
      await collapseOutput();
      await page.locator('.toolbar-actions').getByRole('button', { name: 'Trace aufzeichnen', exact: true }).click();
      await resultPane.waitFor();
      await page.locator('#trace-controls:not([hidden])').waitFor();
      assert.ok(Number(await page.locator('#trace-position').getAttribute('max')) > 0);
      await page.locator('#trace-next').click();
      assert.match(await page.locator('#trace-counter').textContent(), /^2 \/ /);
      await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    }
    await collapseOutput();
    await run.click();
    await resultPane.waitFor();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    await collapseOutput();
    await page.locator('[data-editor-action=debug]').click();
    await resultPane.waitFor();
    await page.locator('#debug-start').click();
    await page.locator('#debug-step:enabled').waitFor();
    await page.locator('#debug-step').click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.includes('main.pseudo2:11'), variant === 'standalone' ? '#debug-position' : '#debug-status');
    await page.locator('#debug-stop').click();
    await page.locator('#debug-start:enabled').waitFor();
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    // Die Icondarstellung darf weder Klickhandler noch den exportierten Quelltext aendern.
    await page.evaluate(() => { globalThis.originalSavePicker = window.showSaveFilePicker; window.showSaveFilePicker = undefined; });
    const savedSource = await currentSource();
    const saveDownload = page.waitForEvent('download');
    await page.locator('[data-editor-action=save]').click();
    const sourceDownload = await saveDownload;
    assert.equal(sourceDownload.suggestedFilename(), 'main.pseudo2');
    assert.equal(await readFile(await sourceDownload.path(), 'utf8'), savedSource);
    await page.evaluate(() => { window.showSaveFilePicker = globalThis.originalSavePicker; delete globalThis.originalSavePicker; });
    await assertHeader();
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-toolbar-icons.png`) });
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.locator('.toolbar-actions').screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-toolbar-actions.png`) });
    if (process.env.PSEUDO2_TOOLBAR_ONLY) {
      // Enger UI-Test fuer Symbolaktionen, ohne die getrennten Workspace-/Reloadfaelle.
      for (const width of [1440, 1024, 760, 600, 375, 320, 1440]) {
        await page.setViewportSize({ width, height: 960 }); await assertHeader();
        const buttons = await page.locator('.toolbar-actions > .editor-action').all();
        for (const button of buttons) {
          const rect = await button.boundingBox();
          assert.ok(rect.x >= 0 && rect.x + rect.width <= width, `${variant}: icon inside ${width}px viewport`);
        }
        if (variant === 'standalone') {
          const rows = new Set(await Promise.all(buttons.map(async button => (await button.boundingBox()).y)));
          assert.equal(rows.size, 1, `standalone: single toolbar row at ${width}px`);
        }
        if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-toolbar-${width}.png`) });
      }
      assert.deepEqual(errors, [], `${variant}: toolbar browser errors`);
      console.log(`${variant}: responsive header, status-bar version and toolbar actions at 1440/1024/760/600/375/320px passed`);
      await context.close(); continue;
    }
    // Eingeklappte Bereiche behalten Inhalt und Groesse; Vollbild veraendert keine Praeferenzen.
    phase = 'collapse and fullscreen';
    const viewOption = async label => {
      await page.getByRole('menubar').getByRole('menuitem', { name: 'Ansicht', exact: true }).click();
      await page.getByRole('menuitemcheckbox', { name: label, exact: true }).click();
    };
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    const expandedWidth = (await editorPane.boundingBox()).width;
    await collapseResult.click();
    assert.equal(await resultPane.isVisible(), false);
    const collapsedWidth = (await editorPane.boundingBox()).width;
    assert.ok(collapsedWidth > expandedWidth + 100, JSON.stringify({ expandedWidth, collapsedWidth,
      layout: await page.locator('.pane-layout').evaluate(element => ({ width: element.clientWidth, tracks: getComputedStyle(element).gridTemplateColumns, style: element.getAttribute('style') })) }));
    assert.equal(await output.textContent().then(text => text.trim()), '49');
    if (variant === 'standalone') {
      // Bei verborgenem Mittelbereich bleibt der Trenner zur Variablenansicht bedienbar.
      const before = (await page.locator('.variables-pane').boundingBox()).width;
      await drag(page.locator('.pane-layout > [data-pane-boundary="0"]'), -25);
      assert.ok((await page.locator('.variables-pane').boundingBox()).width > before + 15);
      await page.getByRole('button', { name: 'Variablen zuklappen', exact: true }).click();
      assert.equal(await page.locator('.variables-pane').isVisible(), false);
    }
    await reload();
    if (variant === 'workbench') {
      await page.waitForFunction(version => document.querySelector('#language-version')?.textContent.includes(version), PSEUDO2_VERSION);
      await page.locator('#button-start').click();
    }
    await restoreResult.waitFor();
    assert.equal(await resultPane.isVisible(), false);
    await viewOption('Ergebnis');
    assert.equal(await resultPane.isVisible(), true);
    if (variant === 'standalone') {
      await page.getByRole('button', { name: 'Variablen aufklappen', exact: true }).click();
      assert.equal(await page.locator('.variables-pane').isVisible(), true);
    } else {
      const variables = page.locator('#variable-list').locator('..');
      await viewOption('Variablen'); assert.equal(await variables.getAttribute('open'), null);
      await viewOption('Variablen'); assert.notEqual(await variables.getAttribute('open'), null);
    }
    const checkFullscreen = async (source = project.files['main.pseudo2']) => {
      await page.locator('.pane-editor-fullscreen').waitFor();
      const rect = await editorPane.boundingBox();
      const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
      assert.ok(Math.abs(rect.x) < 1 && Math.abs(rect.y) < 1);
      assert.ok(Math.abs(rect.width - viewport.width) < 2 && Math.abs(rect.height - viewport.height) < 2);
      assert.equal(await explorer.isVisible(), false);
      assert.equal(await currentSource(), source);
    };
    const beforeFullscreen = (await editorPane.boundingBox()).width;
    await viewOption('Editor-Vollbild'); await checkFullscreen();
    const fullscreenOutput = page.getByRole('region', { name: 'Ausführungsausgabe', exact: true });
    const outputToggle = page.getByRole('button', { name: 'Ausgabe im Editor-Vollbild', exact: true });
    assert.equal(await outputToggle.getAttribute('aria-pressed'), 'false');
    assert.equal(await fullscreenOutput.isVisible(), false);
    if (variant === 'standalone') await page.locator('.cm-content').first().focus();
    else await page.evaluate(() => globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').focus());
    await page.keyboard.press('Control+F5');
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    assert.equal(await fullscreenOutput.isVisible(), false);
    await outputToggle.click();
    await page.waitForFunction(() => document.querySelector('.pane-fullscreen-output pre')?.textContent.trim() === '49');
    const checkBottomOutput = async () => {
      const rect = await fullscreenOutput.boundingBox();
      const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
      assert.ok(rect && rect.y > viewport.height * .35 && rect.y + rect.height <= viewport.height + 1);
      assert.ok(rect.x >= 0 && rect.x + rect.width <= viewport.width + 1);
    };
    await checkBottomOutput();
    const outputHeight = (await fullscreenOutput.boundingBox()).height;
    await page.getByRole('separator', { name: 'Höhe der Vollbildausgabe', exact: true }).press('ArrowUp');
    await page.waitForFunction(height => document.querySelector('.pane-fullscreen-output').getBoundingClientRect().height > height + 10, outputHeight);
    if (variant === 'standalone') {
      await page.locator('[data-result-tab="javascript"]').evaluate(button => button.click());
      assert.equal((await fullscreenOutput.locator('pre').textContent()).trim(), '49');
      await page.locator('[data-result-tab="output"]').evaluate(button => button.click());
    }
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-fullscreen.png`) });
    await page.getByRole('button', { name: 'Editor-Vollbild beenden', exact: true }).click();
    await page.locator('.pane-editor-fullscreen').waitFor({ state: 'detached' });
    assert.equal(await fullscreenOutput.isVisible(), false);
    assert.ok(Math.abs((await editorPane.boundingBox()).width - beforeFullscreen) < 2);
    // Browser ohne Fullscreen-Freigabe erhalten denselben Fenstermodus mit Escape-Rueckkehr.
    await page.evaluate(() => { globalThis.savedRequestFullscreen = document.documentElement.requestFullscreen; document.documentElement.requestFullscreen = undefined; });
    await page.getByRole('button', { name: 'Editor im Vollbild', exact: true }).click(); await checkFullscreen();
    assert.equal(await fullscreenOutput.isVisible(), true);
    await page.getByRole('button', { name: 'Ausgabe im Vollbild ausblenden', exact: true }).click();
    assert.equal(await fullscreenOutput.isVisible(), false);
    await outputToggle.click(); assert.equal(await fullscreenOutput.isVisible(), true);
    await page.keyboard.press('Escape');
    await page.locator('.pane-editor-fullscreen').waitFor({ state: 'detached' });
    await page.evaluate(() => { document.documentElement.requestFullscreen = globalThis.savedRequestFullscreen; });
    assert.ok(Math.abs((await editorPane.boundingBox()).width - beforeFullscreen) < 2);
    // Aktive Datei samt Entwurf und Haltepunkt verschieben, neu laden und zurueckziehen.
    await explorer.hover();
    await page.getByRole('button', { name: 'Neuer Ordner', exact: true }).click();
    await page.locator('.project-dialog input').fill('archive');
    await page.locator('.project-dialog button[type=submit]').click();
    let movingDraft = project.files['main.pseudo2'] + '\n// ungespeicherter Verschiebe-Entwurf';
    await edit(movingDraft); await toggleBreakpoint(1);
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').dragTo(page.locator('[data-folder-path="archive"]'));
    await page.locator('.project-tree [data-file-path="archive/main.pseudo2"]').waitFor();
    assert.equal(await page.locator('.project-tree [data-file-path="main.pseudo2"]').count(), 0);
    assert.equal(await page.getByRole('tab', { name: 'archive/main.pseudo2', exact: true }).getAttribute('aria-selected'), 'true');
    assert.equal(await currentSource(), movingDraft);
    assert.equal(await page.locator('.debug-breakpoint-row').count(), 1);
    if (variant !== 'standalone') assert.equal(await page.evaluate(() => globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').getModel().uri.path), '/workspace/archive/main.pseudo2');
    const addition = '\n// nach dem Verschieben weiterbearbeitet';
    movingDraft += addition;
    if (variant === 'standalone') await edit(movingDraft);
    else await page.evaluate(text => {
      const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
      const model = editor.getModel(); editor.setPosition(model.getPositionAt(model.getValueLength()));
      editor.trigger('test', 'type', { text });
    }, addition);
    assert.equal(await page.locator('.debug-breakpoint-row').count(), 1);
    await page.locator('.project-tree [data-file-path="archive/main.pseudo2"]').dragTo(page.locator('.project-root-toggle'));
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').waitFor();
    assert.equal(await currentSource(), movingDraft);
    assert.equal(await page.locator('.debug-breakpoint-row').count(), 1);
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').dragTo(page.locator('[data-folder-path="archive"]'));
    await page.locator('.project-tree [data-file-path="archive/main.pseudo2"]').waitFor();
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-moved-file.png`) });
    await reload();
    if (variant === 'workbench') {
      await page.waitForFunction(version => document.querySelector('#language-version')?.textContent.includes(version), PSEUDO2_VERSION);
      await page.locator('#button-start').click();
    }
    await page.locator('.project-tree [data-file-path="archive/main.pseudo2"]').waitFor();
    assert.equal(await currentSource(), movingDraft);
    assert.equal(await page.locator('.debug-breakpoint-row').count(), 1);
    await page.locator('.project-tree [data-file-path="archive/main.pseudo2"]').dragTo(page.locator('.project-root-toggle'));
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').waitFor();
    assert.equal(await currentSource(), movingDraft);
    await toggleBreakpoint(1); await edit(project.files['main.pseudo2']);
    assert.equal(await page.locator('.debug-breakpoint-row').count(), 0);
    // Ein geoeffneter, inaktiver Bibliotheksreiter folgt auch dem Kontextmenue-Pfadwechsel.
    await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').click();
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Verschieben', exact: true }).click();
    await page.getByRole('combobox', { name: 'Zielordner' }).selectOption('archive');
    await page.getByRole('button', { name: 'Verschieben', exact: true }).click();
    assert.equal(await page.getByRole('tab', { name: 'archive/math.pseudo2', exact: true }).getAttribute('aria-selected'), 'false');
    assert.equal(await page.getByRole('tab', { name: 'lib/math.pseudo2', exact: true }).count(), 0);
    assert.equal(await currentSource(), project.files['main.pseudo2']);
    await page.locator('.project-tree [data-file-path="archive/math.pseudo2"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Verschieben', exact: true }).click();
    await page.getByRole('combobox', { name: 'Zielordner' }).selectOption('lib');
    await page.getByRole('button', { name: 'Verschieben', exact: true }).click();
    // Umbenennen folgt demselben Pfadwechsel wie Verschieben; F2 und Reitermenue bleiben gleichwertig.
    await toggleBreakpoint(1);
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').press('F2');
    await page.getByRole('textbox', { name: 'Neuer Dateiname' }).fill('renamed-main');
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-rename-dialog.png`) });
    await page.getByRole('button', { name: 'Umbenennen', exact: true }).click();
    assert.equal(await page.getByRole('tab', { name: 'renamed-main.pseudo2', exact: true }).getAttribute('aria-selected'), 'true');
    assert.equal(await currentSource(), project.files['main.pseudo2']);
    assert.equal(await page.locator('.debug-breakpoint-row').count(), 1);
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    await fileAction('lib/math.pseudo2', 'Umbenennen');
    await page.getByRole('textbox', { name: 'Neuer Dateiname' }).fill('edge.pseudo2');
    await page.getByRole('button', { name: 'Umbenennen', exact: true }).click();
    assert.match(await page.getByRole('dialog').getByRole('alert').textContent(), /existiert bereits/);
    await page.getByRole('button', { name: 'Abbrechen', exact: true }).click();
    assert.equal(await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').count(), 1);
    await fileAction('renamed-main.pseudo2', 'Umbenennen', true);
    await page.getByRole('textbox', { name: 'Neuer Dateiname' }).fill('main.pseudo2');
    await page.getByRole('button', { name: 'Umbenennen', exact: true }).click();
    await toggleBreakpoint(1);
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').press('Delete');
    assert.equal(await page.getByRole('button', { name: 'Abbrechen', exact: true }).evaluate(button => button === document.activeElement), true);
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-delete-dialog.png`) });
    await page.getByRole('button', { name: 'Abbrechen', exact: true }).click();
    assert.equal(await page.locator('.project-tree [data-file-path="main.pseudo2"]').count(), 1);
    await page.locator('[data-workspace-picker=files]').setInputFiles({ name: 'temporary.pseudo2', mimeType: 'text/plain', buffer: Buffer.from('print 12') });
    await page.getByRole('tab', { name: 'temporary.pseudo2', exact: true }).waitFor();
    await toggleBreakpoint(1);
    await fileAction('temporary.pseudo2', 'L\u00f6schen', true);
    await page.getByRole('button', { name: 'L\u00f6schen', exact: true }).click();
    assert.equal(await page.locator('.project-tree [data-file-path="temporary.pseudo2"]').count(), 0);
    assert.equal(await page.getByRole('tab', { name: 'temporary.pseudo2', exact: true }).count(), 0);
    assert.equal(await page.getByRole('tab', { name: 'lib/math.pseudo2', exact: true }).getAttribute('aria-selected'), 'true');
    await page.locator('[data-workspace-picker=files]').setInputFiles({ name: 'temporary.pseudo2', mimeType: 'text/plain', buffer: Buffer.from('print 12') });
    await page.getByRole('tab', { name: 'temporary.pseudo2', exact: true }).waitFor();
    await reload();
    if (variant === 'workbench') {
      await page.waitForFunction(version => document.querySelector('#language-version')?.textContent.includes(version), PSEUDO2_VERSION);
      await page.locator('#button-start').click();
    }
    await page.getByRole('tab', { name: 'temporary.pseudo2', exact: true }).waitFor();
    assert.equal(await page.locator('.debug-breakpoint-row').count(), 0, 'deleted breakpoints must not reappear for a new file');
    await fileAction('temporary.pseudo2', 'L\u00f6schen');
    await page.getByRole('button', { name: 'L\u00f6schen', exact: true }).click();
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    const menuBar = page.getByRole('menubar', { name: 'Hauptmen\u00fc' });
    const choose = async (menu, action) => {
      await menuBar.getByRole('menuitem', { name: menu, exact: true }).click();
      try {
        await page.getByRole('menu', { name: menu, exact: true }).getByRole('menuitem', { name: action, exact: true }).click();
      } catch (error) {
        if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-menu-failure.png`) });
        console.error(await page.locator('[role=menu]').allTextContents());
        throw error;
      }
    };
    if (variant === 'standalone') {
      // Browserfreigaben koennen Clipboardaktionen ueber einen Dateiwechsel hinaus verzoegern.
      await page.evaluate(() => {
        globalThis.clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
        globalThis.originalExecCommand = document.execCommand;
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
          readText: () => new Promise(resolve => { globalThis.completeClipboard = resolve; }),
          writeText: () => new Promise(resolve => { globalThis.completeClipboard = resolve; })
        } });
        document.execCommand = function (command, ...args) {
          return command === 'cut' ? false : globalThis.originalExecCommand.call(this, command, ...args);
        };
      });
      for (const action of ['Einf\u00fcgen', 'Ausschneiden']) {
        for (const roundTrip of [false, true]) {
          await choose('Auswahl', 'Alles ausw\u00e4hlen');
          await page.evaluate(() => { delete globalThis.completeClipboard; });
          await choose('Bearbeiten', action);
          await page.waitForFunction(() => typeof globalThis.completeClipboard === 'function');
          await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').click();
          if (roundTrip) await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
          await page.locator('#source-editor').focus();
          await page.evaluate(() => globalThis.completeClipboard('99'));
          await page.getByRole('dialog', { name: 'Aktion nicht m\u00f6glich' }).waitFor();
          await page.getByRole('dialog').getByRole('button', { name: 'Schlie\u00dfen', exact: true }).click();
          assert.equal(await page.locator('#source-editor').inputValue(), project.files[roundTrip ? 'main.pseudo2' : 'lib/math.pseudo2']);
          await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
          assert.equal(await page.locator('#source-editor').inputValue(), project.files['main.pseudo2']);
        }
      }
      await page.evaluate(() => {
        if (globalThis.clipboardDescriptor) Object.defineProperty(navigator, 'clipboard', globalThis.clipboardDescriptor);
        else delete navigator.clipboard;
        document.execCommand = globalThis.originalExecCommand;
        delete globalThis.completeClipboard; delete globalThis.clipboardDescriptor; delete globalThis.originalExecCommand;
      });
    }
    await menuBar.getByRole('menuitem', { name: 'Ausf\u00fchren', exact: true }).click();
    const executionMenu = page.getByRole('menu', { name: 'Ausf\u00fchren', exact: true });
    assert.doesNotMatch(await executionMenu.textContent(), /JavaScript/i);
    assert.equal(await executionMenu.getByRole('menuitem', { name: 'Ausf\u00fchren', exact: true }).count(), 1);
    if (variant === 'standalone') assert.equal(await executionMenu.getByRole('menuitem', { name: 'Generieren', exact: true }).count(), 1);
    await page.keyboard.press('Escape');
    await choose('Ausf\u00fchren', 'Ausf\u00fchren');
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    await choose('Hilfe', '\u00dcber Editor und Pseudo2');
    assert.match(await page.getByRole('dialog').textContent(), new RegExp(`Pseudo2 v${PSEUDO2_VERSION.replaceAll('.', '\\.')}`));
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-about.png`) });
    await page.getByRole('dialog').getByRole('button', { name: 'Schlie\u00dfen', exact: true }).click();
    await choose('Hilfe', 'Tastenk\u00fcrzel');
    assert.match(await page.getByRole('dialog').textContent(), /F10/);
    assert.match(await page.getByRole('dialog').textContent(), /Strg\/Cmd\+Alt\+W/);
    const helpRect = await page.getByRole('dialog').boundingBox();
    const helpHeading = await page.getByRole('dialog').locator('h2').boundingBox();
    assert.ok(helpHeading.y >= helpRect.y && helpHeading.y + helpHeading.height <= helpRect.y + helpRect.height);
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-shortcuts.png`) });
    await page.keyboard.press('Escape');
    await menuBar.getByRole('menuitem', { name: 'Datei', exact: true }).focus();
    await page.keyboard.press('ArrowDown');
    await page.getByRole('menu', { name: 'Datei', exact: true }).waitFor();
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-file-menu.png`) });
    await page.keyboard.press('ArrowRight');
    await page.getByRole('menu', { name: 'Bearbeiten', exact: true }).waitFor();
    await page.keyboard.press('Escape');

    // Schliessen entfernt nur Reiter; Entwuerfe und Projektdateien bleiben erhalten, auch nach Reload.
    await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').click();
    const draft = project.files['lib/math.pseudo2'] + '\n// Tab-Entwurf bleibt erhalten';
    await edit(draft);
    await page.getByRole('button', { name: 'main.pseudo2 schlie\u00dfen', exact: true }).click();
    assert.equal(await page.getByRole('tab', { name: 'main.pseudo2', exact: true }).count(), 0);
    assert.equal(await page.locator('.project-tree [data-file-path="main.pseudo2"]').count(), 1);
    await page.getByRole('button', { name: 'lib/math.pseudo2 schlie\u00dfen', exact: true }).click();
    await page.locator('.project-empty:not([hidden])').waitFor();
    assert.equal(await run.isDisabled(), true);
    await reload();
    if (variant === 'workbench') {
      await page.waitForFunction(version => document.querySelector('#language-version')?.textContent.includes(version), PSEUDO2_VERSION);
      await page.locator('#button-start').click();
    }
    await page.locator('.project-empty:not([hidden])').waitFor();
    await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').click();
    const currentText = async () => variant === 'standalone' ? page.locator('#source-editor').inputValue()
      : page.evaluate(() => globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').getValue());
    assert.equal(await currentText(), draft);
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    await choose('Auswahl', 'Alles ausw\u00e4hlen');
    await choose('Bearbeiten', 'Zeilenkommentare umschalten');
    assert.match(await currentText(), /\/\/.*var e/);
    await choose('Bearbeiten', 'R\u00fcckg\u00e4ngig');
    assert.equal(await currentText(), project.files['main.pseudo2']);
    await choose('Gehe zu', 'Zeile');
    await page.getByRole('dialog').getByRole('spinbutton', { name: 'Zeilennummer' }).fill('2');
    await page.getByRole('dialog').getByRole('button', { name: 'Gehe zu', exact: true }).click();
    if (variant === 'standalone') assert.equal(await page.locator('#source-editor').evaluate(editor => editor.value.slice(0, editor.selectionStart).split('\n').length), 2);
    else assert.equal(await page.evaluate(() => globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2').getPosition().lineNumber), 2);
    await page.locator('.project-tab[data-tab-path="lib/math.pseudo2"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Editor schlie\u00dfen', exact: true }).click();
    assert.equal(await page.getByRole('tab', { name: 'lib/math.pseudo2', exact: true }).count(), 0);
    await page.keyboard.press('Control+Alt+w');
    await page.locator('.project-empty:not([hidden])').waitFor();
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '49', variant === 'standalone' ? '#result-content' : '#exespan');
    if (variant !== 'standalone') {
      const section = page.locator('#exespan').locator('..');
      const height = (await section.boundingBox()).height;
      await drag(page.locator('.pane-section-handle:not([hidden])').first(), 0, 35);
      assert.ok((await section.boundingBox()).height > height + 20);
    }

    // Datei und Ordner anlegen; Reiterwechsel duerfen den bisherigen Text nicht verlieren.
    await explorer.hover();
    await page.getByRole('button', { name: 'Neuer Ordner', exact: true }).click();
    await page.locator('.project-dialog input').fill('helpers');
    await page.locator('.project-dialog button[type=submit]').click();
    await page.setViewportSize({ width: 1109, height: 828 });
    await page.locator('[data-folder-path="helpers"]').click({ button: 'right' });
    const menuRect = await page.getByRole('menu').boundingBox();
    assert.ok(menuRect.x >= 0 && menuRect.x + menuRect.width <= 1109);
    assert.ok(menuRect.y >= 0 && menuRect.y + menuRect.height <= 828);
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-explorer-menu.png`) });
    await page.getByRole('menuitem', { name: 'Neue Datei', exact: true }).click();
    assert.match(await page.locator('.project-target').textContent(), /helpers/);
    await page.locator('.project-dialog input').fill('extra.pseudo2');
    await page.locator('.project-dialog button[type=submit]').click();
    await page.setViewportSize({ width: 1440, height: 960 });
    await edit('func extra()\n    return 3 * 3');
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    const mainWithExtra = 'func extra()\n    return 9\nprint extra()';
    await edit(mainWithExtra);
    await page.locator('[data-workspace-picker=files]').setInputFiles([
      { name: 'a b.pseudo2', mimeType: 'text/plain', buffer: Buffer.from('func spaced()\n    return 1') },
      { name: 'a%20b.pseudo2', mimeType: 'text/plain', buffer: Buffer.from('var taskValue = 7\nprint taskValue\nfunc encoded()\n    return 2') }
    ]);
    await page.locator('.project-tree [data-file-path="a%20b.pseudo2"]').click();
    await page.waitForFunction(() => document.querySelector('#variable-list')?.textContent.includes('taskValue'));
    assert.doesNotMatch(await page.locator('#variable-list').textContent(), /main\.pseudo2|square/);
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '7', variant === 'standalone' ? '#result-content' : '#exespan');
    assert.match(await page.locator('#variable-list').textContent(), /taskValue/);
    // Ein spaet abgeschlossener Lauf darf die Ausgabe eines inzwischen gewechselten Reiters nicht ueberschreiben.
    await edit('print "late result"');
    await page.evaluate(() => {
      const original = Worker.prototype.postMessage;
      Worker.prototype.postMessage = function (message, ...rest) {
        if (typeof message?.source === 'string' && message.source.includes('late result')) {
          Worker.prototype.postMessage = original;
          this.addEventListener('message', () => { globalThis.delayedRunFinished = true; }, { once: true });
          globalThis.finishDelayedRun = () => original.call(this, message, ...rest);
        } else original.call(this, message, ...rest);
      };
    });
    await run.click();
    await page.waitForFunction(() => typeof globalThis.finishDelayedRun === 'function');
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    await page.evaluate(() => globalThis.finishDelayedRun());
    await page.waitForFunction(() => globalThis.delayedRunFinished === true);
    await page.evaluate(() => new Promise(requestAnimationFrame));
    assert.doesNotMatch(await output.textContent(), /late result/);
    await page.waitForFunction(() => !document.querySelector('#variable-list')?.textContent.includes('taskValue'));
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '9', variant === 'standalone' ? '#result-content' : '#exespan');

    // Vorschlaege stammen ausschliesslich aus dem aktiven Programm.
    await edit('func square(value)\n    return value * value\nprint squ');
    if (variant === 'standalone') {
      await page.locator('#source-editor').press('Control+Space');
      await page.locator('#completion-list').filter({ hasText: 'square' }).waitFor();
    } else {
      await page.evaluate(() => {
        const editor = globalThis.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'pseudo2');
        editor.setPosition({ lineNumber: 3, column: 10 });
        editor.trigger('keyboard', 'editor.action.triggerSuggest', {});
      });
      await page.locator('.suggest-widget.visible').filter({ hasText: 'square' }).waitFor();
      await page.keyboard.press('Escape');
    }
    await edit(mainWithExtra);

    // Fehler erscheinen beim Oeffnen der betroffenen Datei mit deren lokaler Zeile.
    await page.locator('.project-tree [data-file-path="helpers/extra.pseudo2"]').click();
    await edit('func extra()\n    return missing');
    if (variant === 'standalone') {
      await page.locator('#validate-button').click();
      assert.match(await output.textContent(), /helpers\/extra\.pseudo2:2/);
      await edit('func extra()\n    return 3 * 3');
    } else {
      await page.waitForFunction(() => globalThis.monaco.editor.getModelMarkers({ owner: 'pseudo2-workspace' }).some(marker => marker.resource.path.endsWith('helpers/extra.pseudo2') && marker.startLineNumber === 2));
      await edit('func extra()\n    return 3 * 3');
    }
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '9', variant === 'standalone' ? '#result-content' : '#exespan');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Weitere Explorer-Aktionen', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Workspace speichern', exact: true }).click();
    const download = await downloadPromise;
    const exported = JSON.parse(await readFile(await download.path(), 'utf8'));
    assert.equal(exported.files['helpers/extra.pseudo2'], 'func extra()\n    return 3 * 3');
    assert.equal(exported.entryFile, 'main.pseudo2');

    // Fremde Haltepunkte bleiben getrennt; lokale Haltepunkte und Neustart bleiben nutzbar.
    await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').click();
    await toggleBreakpoint(2);
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    await toggleBreakpoint(2);
    await page.locator(variant === 'standalone' ? '#debug-button' : '#button-debug').click();
    await page.locator('#debug-start').click();
    await page.locator('#debug-continue:enabled').waitFor();
    await page.locator('#debug-continue').click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.includes('main.pseudo2:2'), variant === 'standalone' ? '#debug-position' : '#debug-status');
    assert.equal(await page.locator('.project-tree [aria-current=true]').getAttribute('data-file-path'), 'main.pseudo2');
    await page.locator('#debug-restart').click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.includes('main.pseudo2:3'), variant === 'standalone' ? '#debug-position' : '#debug-status');
    await page.locator('#debug-continue').click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.includes('main.pseudo2:2'), variant === 'standalone' ? '#debug-position' : '#debug-status');
    await page.locator('#debug-continue').click();
    await page.locator('#debug-stop:disabled').waitFor();
    await page.locator('.project-tree [data-file-path="lib/math.pseudo2"]').click();
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '999', variant === 'standalone' ? '#result-content' : '#exespan');
    await page.locator('.project-tree [data-file-path="main.pseudo2"]').click();
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '9', variant === 'standalone' ? '#result-content' : '#exespan');
    if (process.env.PSEUDO2_SCREENSHOT_DIR) {
      await mkdir(process.env.PSEUDO2_SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-workspace.png`) });
    }
    await page.setViewportSize({ width: 375, height: 1000 });
    await page.waitForFunction(() => document.querySelector('.pane-layout')?.getAttribute('data-pane-axis') === 'horizontal');
    const expandedHeight = (await editorPane.boundingBox()).height;
    await collapseResult.click();
    assert.ok((await editorPane.boundingBox()).height > expandedHeight + 50);
    if (variant === 'standalone') await page.getByRole('button', { name: 'Variablen zuklappen', exact: true }).click();
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-collapsed-mobile.png`) });
    await restoreResult.click();
    if (variant === 'standalone') await page.getByRole('button', { name: 'Variablen aufklappen', exact: true }).click();
    const mobileSource = await currentSource();
    await page.evaluate(() => { globalThis.savedRequestFullscreen = document.documentElement.requestFullscreen; document.documentElement.requestFullscreen = undefined; });
    await page.getByRole('button', { name: 'Editor im Vollbild', exact: true }).click(); await checkFullscreen(mobileSource);
    assert.equal(await outputToggle.getAttribute('aria-pressed'), 'true');
    assert.equal(await fullscreenOutput.isVisible(), true); await checkBottomOutput();
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-fullscreen-mobile.png`) });
    await page.keyboard.press('Escape');
    await page.locator('.pane-editor-fullscreen').waitFor({ state: 'detached' });
    await page.evaluate(() => { document.documentElement.requestFullscreen = globalThis.savedRequestFullscreen; });
    await assertHeader();
    await viewOption('Ausgabe im Editor-Vollbild');
    assert.equal(await outputToggle.getAttribute('aria-pressed'), 'false');
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-workspace-mobile.png`) });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, `${variant}: horizontal overflow`);
    await choose('Hilfe', 'Tastenk\u00fcrzel');
    const mobileHelp = await page.getByRole('dialog').boundingBox();
    assert.ok(mobileHelp.x >= 0 && mobileHelp.x + mobileHelp.width <= 375);
    assert.equal(await page.getByRole('dialog').locator('section').evaluate(body => body.scrollWidth > body.clientWidth), false);
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-shortcuts-mobile.png`) });
    await page.getByRole('dialog').getByRole('button', { name: 'Schlie\u00dfen', exact: true }).click();
    const toolbarRect = await page.locator('.toolbar').boundingBox();
    const layoutRect = await page.locator('.pane-layout').boundingBox();
    assert.ok(layoutRect.y >= toolbarRect.y + toolbarRect.height - 1, `${variant}: toolbar must not overlap workspace`);
    const editorHeight = (await editorPane.boundingBox()).height;
    await page.locator('.pane-layout > [data-pane-boundary="0"]').press('ArrowDown');
    assert.ok((await editorPane.boundingBox()).height > editorHeight + 10);
    assert.deepEqual(errors, [], `${variant}: browser errors`);
    await reload();
    if (variant === 'workbench') {
      await page.waitForFunction(version => document.querySelector('#language-version')?.textContent.includes(version), PSEUDO2_VERSION);
      await page.locator('#button-start').click();
    }
    await page.locator('.project-tree [data-file-path="helpers/extra.pseudo2"]').waitFor();
    assert.equal(await outputToggle.getAttribute('aria-pressed'), 'false');
    if (variant !== 'standalone') {
      // Ein waehrend des Imports gestoppter Editor darf spaeter kein Projekt veraendern.
      await page.evaluate(() => {
        const original = File.prototype.text;
        File.prototype.text = async function () {
          if (this.name !== 'cancelled.pseudo2') return original.call(this);
          return new Promise(resolve => { globalThis.finishCancelledImport = () => resolve('func cancelled()\n    return 0'); });
        };
      });
      await page.locator('[data-workspace-picker=files]').setInputFiles({ name: 'cancelled.pseudo2', mimeType: 'text/plain', buffer: Buffer.from('') });
      await page.locator('#button-dispose').click();
      phase = 'editor stopped';
      await page.locator('#button-start:enabled').waitFor();
      assert.equal(await page.locator('.editor-titlebar .editor-logo').count(), 1);
      assert.equal(await page.locator('.editor-statusbar #language-version').textContent(), `v${PSEUDO2_VERSION}`);
      await page.evaluate(() => globalThis.finishCancelledImport());
      await page.locator('#button-start').click();
      await page.locator('.project-explorer').waitFor();
      await assertHeader();
      assert.equal(await page.locator('.project-tree [data-file-path="cancelled.pseudo2"]').count(), 0);
    }
    await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '9', variant === 'standalone' ? '#result-content' : '#exespan');
    // Letzte Datei entfernen, denselben Pfad neu anlegen und einen leeren Workspace wiederherstellen.
    await page.setViewportSize({ width: 731, height: 828 });
    const singleFile = { ...project, files: { 'last.pseudo2': 'print 55' }, folders: [], activeFile: 'last.pseudo2', entryFile: 'last.pseudo2' };
    await page.locator('[data-workspace-picker=project]').setInputFiles({ name: 'single.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(singleFile)) });
    await page.getByRole('tab', { name: 'last.pseudo2', exact: true }).waitFor();
    await reload();
    if (variant === 'workbench') {
      await page.waitForFunction(version => document.querySelector('#language-version')?.textContent.includes(version), PSEUDO2_VERSION);
      await page.locator('#button-start').click();
    }
    await page.locator('.project-tree [data-file-path="last.pseudo2"]').waitFor();
    for (const recreate of [true, false]) {
      await fileAction('last.pseudo2', 'L\u00f6schen');
      await page.getByRole('button', { name: 'L\u00f6schen', exact: true }).click();
      await page.locator('.project-empty:not([hidden])').waitFor();
      assert.equal(await page.locator('.project-tree [data-file-path]').count(), 0);
      assert.equal(await page.locator('.project-tabs [role=tab]').count(), 0);
      assert.equal(await run.isDisabled(), true);
      if (recreate) {
        await page.locator('.project-empty').getByRole('button', { name: 'Neue Datei', exact: true }).click();
        await page.locator('.project-dialog input').fill('last.pseudo2');
        await page.locator('.project-dialog button[type=submit]').click();
        assert.equal(await currentSource(), '');
        assert.equal(await page.locator('.debug-breakpoint-row').count(), 0);
        await edit('print 77'); await run.click();
        await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '77', variant === 'standalone' ? '#result-content' : '#exespan');
      }
    }
    const emptyDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Weitere Explorer-Aktionen', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Workspace speichern', exact: true }).click();
    const emptyData = JSON.parse(await readFile(await (await emptyDownload).path(), 'utf8'));
    assert.deepEqual(emptyData.files, {}); assert.equal(emptyData.activeFile, ''); assert.equal(emptyData.entryFile, '');
    await reload();
    if (variant === 'workbench') {
      await page.waitForFunction(version => document.querySelector('#language-version')?.textContent.includes(version), PSEUDO2_VERSION);
      await page.locator('#button-start').click();
    }
    await page.locator('.project-empty:not([hidden])').waitFor();
    assert.equal(await page.locator('.project-tree [data-file-path]').count(), 0);
    assert.equal(await run.isDisabled(), true);
    if (process.env.PSEUDO2_SCREENSHOT_DIR) await page.screenshot({ path: resolve(process.env.PSEUDO2_SCREENSHOT_DIR, `${variant}-empty-workspace.png`) });
    await page.locator('.project-empty').getByRole('button', { name: 'Neue Datei', exact: true }).click();
    await page.locator('.project-dialog input').fill('recovered.pseudo2');
    await page.locator('.project-dialog button[type=submit]').click();
    await edit('print 88'); await run.click();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.trim() === '88', variant === 'standalone' ? '#result-content' : '#exespan');
    assert.deepEqual(errors, [], `${variant}: browser errors after rename/delete/empty recovery`);
    console.log(`${variant}: workspace, collapse, fullscreen, move, rename, delete, empty recovery, execution, diagnostics, completion and debug passed`);
    await context.close();
  }
} finally { await browser.close(); }

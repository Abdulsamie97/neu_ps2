/**
 * @file editor-header.ts
 * @brief Kompakte Pseudo2-Kopfzeile mit Symbol, Tooltip und sichtbarer Sprachversion.
 * @author Abdul
 */

import { menuShortcutLabel } from './editor-menu.js';
import { RUN_EDITOR_SHORTCUT, WORKSPACE_SHORTCUTS } from './editor-shortcuts.js';
import { getEditorTheme, installEditorTheme, onEditorThemeChange, toggleEditorTheme } from './editor-theme.js';

/** Beschreibt nur die Darstellung; vorhandene Buttons behalten ihre Eventhandler und Zustaende. */
interface ToolbarAction {
  ids: readonly string[];
  name: string;
  label: string;
  glyph?: number;
  paths?: readonly string[];
  hint?: string;
}

/** Codicons aus dem bereits von Monaco und dem Offline-Bundle verwendeten Font.
 * Dokumentaktionen verwenden getrennte SVG-Konturen statt ueberlagerter Schriftzeichen. */
const ACTIONS: readonly ToolbarAction[] = [
  { ids: ['validate-button'], name: 'validate', label: 'Validieren', paths: [
    'M12 2.5H4.5a1 1 0 0 0-1 1v17a1 1 0 0 0 1 1H13M12 2.5l5 5v8M12 2.5v5h5M6.5 10.5h7M6.5 13.5h7M6.5 16.5h3',
    'm14.5 19 2.5 2.5 5-6'
  ] },
  { ids: ['generate-button'], name: 'generate', label: 'Generieren', paths: [
    'M12 2.5H4.5a1 1 0 0 0-1 1v17a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-3M12 2.5l4.5 5v3M12 2.5v5h4.5',
    'M8.5 10.5c-1.5 0-1.5.5-1.5 1.5v.5c0 .8-.3 1-1 1 .7 0 1 .3 1 1v.5c0 1 0 1.5 1.5 1.5M11 10.5c1.5 0 1.5.5 1.5 1.5v.5c0 .8.3 1 1 1-.7 0-1 .3-1 1v.5c0 1 0 1.5-1.5 1.5',
    'M16 13.5h6m-2.5-2.5 2.5 2.5-2.5 2.5'
  ] },
  { ids: ['pretty-button'], name: 'pretty', label: 'Pretty Print', glyph: 0xebcf },
  { ids: ['run-button', 'button-execute'], name: 'run', label: 'Ausf\u00fchren', glyph: 0xeb2c, hint: RUN_EDITOR_SHORTCUT.hint },
  { ids: ['debug-button', 'button-debug'], name: 'debug', label: 'Debuggen', glyph: 0xead8 },
  { ids: ['trace-button'], name: 'trace', label: 'Trace aufzeichnen' },
  { ids: ['save-button', 'button-save'], name: 'save', label: 'Speichern', glyph: 0xeb4b, hint: menuShortcutLabel(WORKSPACE_SHORTCUTS.saveFile) }
];

/** Gemeinsame Masse fuer Offline-Editor, JavaScript-Runner und Workbench. */
const STYLE = `
.app-shell.has-compact-editor-header,.app-shell.has-compact-editor-header.has-editor-menubar{grid-template-rows:auto minmax(0,1fr) auto}
.editor-header{display:flex;flex:none;flex-wrap:wrap;align-items:center;gap:2px 12px;min-width:0;min-height:36px;padding:2px 12px;box-sizing:border-box;color:var(--ps2-text);background:var(--ps2-background);border-bottom:1px solid var(--ps2-border)}
.editor-titlebar{display:flex;flex:0 1 auto;align-items:center;min-width:0;max-width:100%;min-height:31px;height:31px;box-sizing:border-box}
.editor-logo{position:relative;display:inline-flex;flex:none;align-items:center;justify-content:center;width:27px;height:25px;box-sizing:border-box;margin-right:9px;border:1px solid var(--ps2-border);border-radius:4px;background:var(--ps2-button);color:var(--ps2-text);font:700 14px Arial,sans-serif;cursor:help}
.editor-logo sub{position:static;align-self:flex-end;margin-bottom:4px;color:var(--ps2-variable);font:700 11px Arial,sans-serif}
.editor-logo:focus-visible{outline:1px solid #007fd4;outline-offset:2px}
.editor-logo-tooltip{position:absolute;z-index:11000;left:0;top:calc(100% + 7px);padding:6px 9px;border:1px solid var(--ps2-border);border-radius:4px;background:var(--ps2-button);color:var(--ps2-text);box-shadow:0 3px 10px #0006;font:12px 'Segoe UI',Arial,sans-serif;white-space:nowrap;visibility:hidden;opacity:0;pointer-events:none}
.editor-logo:hover .editor-logo-tooltip,.editor-logo:focus .editor-logo-tooltip{visibility:visible;opacity:1}
.editor-titlebar .editor-menubar{flex:0 1 auto;min-width:0;max-width:none;min-height:30px;height:30px;padding:0;border:0;background:transparent}
.editor-header>.toolbar{display:flex;flex:0 1 auto;flex-direction:row;align-items:center;min-width:0;max-width:100%;min-height:32px;margin-left:auto;gap:0;justify-content:flex-end;padding:0;border:0;background:transparent}
.editor-header .toolbar-actions{gap:6px;min-width:0;max-width:100%;justify-content:flex-end}
.editor-header .toolbar-actions button{min-height:28px;height:28px;padding:0 11px;font-size:12px}
.editor-header .toolbar-actions button.editor-action{--action-bg:var(--ps2-button);position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;width:32px;min-width:32px;height:30px;min-height:30px;padding:0;border-radius:4px;border-color:var(--ps2-border)!important;background:var(--action-bg)!important;color:var(--ps2-text)!important}
.editor-header .toolbar-actions button.editor-action:hover:not(:disabled){--action-bg:var(--ps2-button-hover);border-color:var(--ps2-border)!important}
.editor-header .toolbar-actions button.editor-action:focus-visible{outline:1px solid #007fd4;outline-offset:1px}
.editor-header .toolbar-actions button.editor-action:disabled{opacity:.42;filter:grayscale(1);cursor:default}
.app-shell>.editor-statusbar{position:sticky;bottom:0;z-index:20;display:flex;flex:none;flex-direction:row;align-items:center;gap:12px;min-width:0;min-height:24px;padding:4px 12px;border-top:1px solid var(--ps2-border);color:var(--ps2-muted);background:var(--ps2-surface);font:11px/1.3 Arial,sans-serif}
.editor-statusbar>:not(#language-version){min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.editor-statusbar>#language-version{flex:none;margin-left:auto;padding:0;border:0;background:none;color:inherit;font:inherit;font-variant-numeric:tabular-nums;white-space:nowrap}
.editor-statusbar .status-pill{min-height:0;padding:0;color:inherit;font:inherit}
.editor-statusbar .status-pill:empty{display:none}
.editor-action-icon{position:relative;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;pointer-events:none}
.editor-action-codicon{font:normal normal normal 20px/1 codicon!important;text-transform:none!important;-webkit-font-smoothing:antialiased}
.editor-action-drawing{display:block;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
[data-editor-action=validate] .editor-action-drawing path:last-child{stroke:#4ecb46}
[data-editor-action=run]>.editor-action-icon,[data-editor-action=debug]>.editor-action-icon{color:#4ecb46}
.editor-action-trace{gap:3px}
.editor-action-trace::before{content:'';position:absolute;left:2px;right:2px;top:11px;border-top:1.5px solid currentColor}
.editor-action-step{position:relative;width:5px;height:6px;border:1.5px solid currentColor;background:var(--action-bg)}
.editor-action-record{position:absolute;top:1px;right:1px;width:5px;height:5px;border-radius:50%;background:#ff4a4a}
@media(max-width:700px){.editor-header{padding-inline:8px}.editor-statusbar>:not(:first-child):not(#language-version):not(.status-pill){display:none}}
`;

/**
 * Ersetzt nur die sichtbare Beschriftung der freigegebenen Aktionen durch Icons.
 * Native Tooltips und ARIA-Namen erhalten die Bedeutung fuer Maus und Screenreader.
 * C- und Editor-Lebenszyklusaktionen bleiben beschriftet, um sie nicht mit den
 * gleichartigen Pseudo2-Aktionen zu verwechseln. Wiederholte Aufrufe sind wirkungslos.
 * @param toolbar Werkzeugleiste der jeweiligen Web-Edition.
 */
function installActionIcons(toolbar: HTMLElement): void {
  for (const action of ACTIONS) for (const id of action.ids) {
    const button = toolbar.querySelector<HTMLButtonElement>(`#${id}`);
    if (!button || button.dataset.editorAction) continue;
    const icon = document.createElement('span'); icon.className = 'editor-action-icon'; icon.setAttribute('aria-hidden', 'true');
    if (action.paths) {
      const drawing = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      drawing.classList.add('editor-action-drawing'); drawing.setAttribute('viewBox', '0 0 24 24'); drawing.setAttribute('focusable', 'false');
      for (const data of action.paths) {
        const path = document.createElementNS(drawing.namespaceURI, 'path'); path.setAttribute('d', data); drawing.append(path);
      }
      icon.append(drawing);
    } else if (action.glyph !== undefined) {
      const glyph = document.createElement('span'); glyph.className = 'editor-action-codicon';
      glyph.textContent = String.fromCodePoint(action.glyph); icon.append(glyph);
    } else {
      icon.classList.add('editor-action-trace');
      for (let index = 0; index < 3; index++) {
        const step = document.createElement('span'); step.className = 'editor-action-step'; icon.append(step);
      }
      const record = document.createElement('span'); record.className = 'editor-action-record'; icon.append(record);
    }
    button.classList.add('editor-action'); button.dataset.editorAction = action.name;
    button.setAttribute('aria-label', action.label);
    button.title = action.hint ? `${action.label} (${action.hint})` : action.label;
    button.replaceChildren(icon);
  }
}

/**
 * Ersetzt die grosse sichtbare Brand-Zeile durch das P2-Symbol. Die vorhandene
 * Versionsanzeige wird verschoben, nicht dupliziert; ihre bisherigen Updates
 * bleiben deshalb wirksam. Menues werden spaeter neben dem Symbol eingehangen.
 * Die Aktionsleiste steht daneben und bricht als Gruppe in die naechste Zeile um,
 * sobald der Platz nicht reicht. Version und Speicherstatus stehen in der Fussleiste.
 * Der volle Editionsname bleibt als Hover-/Fokustooltip und fuer Screenreader
 * erhalten. Wiederholte Aufrufe aendern die bestehende Kopfzeile nicht.
 * @param shell App-Huelle mit der bisherigen Toolbar und ihrem Brand-Element.
 */
export function installCompactEditorHeader(shell: HTMLElement): void {
  installEditorTheme();
  if (shell.querySelector('.editor-titlebar')) return;
  const toolbar = shell.querySelector<HTMLElement>(':scope > .toolbar');
  const brand = toolbar?.querySelector<HTMLElement>('.brand');
  if (!toolbar || !brand) return;
  if (!document.getElementById('pseudo2-editor-header-style')) {
    const style = document.createElement('style'); style.id = 'pseudo2-editor-header-style'; style.textContent = STYLE; document.head.append(style);
  }
  installActionIcons(toolbar);
  const theme = document.createElement('button'); theme.type = 'button'; theme.id = 'editor-theme-toggle';
  theme.className = 'editor-theme-toggle'; theme.setAttribute('aria-label', 'Dunkles Design');
  const themeIcon = document.createElement('span'); themeIcon.textContent = String.fromCodePoint(0xeac6);
  themeIcon.setAttribute('aria-hidden', 'true'); theme.append(themeIcon);
  const updateTheme = () => {
    const dark = getEditorTheme() === 'dark';
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln';
  };
  updateTheme(); onEditorThemeChange(updateTheme); theme.onclick = toggleEditorTheme;
  toolbar.querySelector('.toolbar-actions')?.append(theme);
  const name = brand.querySelector('strong,b')?.textContent?.trim() || 'Pseudo2';
  const header = document.createElement('header'); header.className = 'editor-titlebar'; header.setAttribute('aria-label', 'Pseudo2');
  const logo = document.createElement('span'); logo.className = 'editor-logo'; logo.tabIndex = 0;
  logo.role = 'img'; logo.setAttribute('aria-label', 'Pseudo2'); logo.setAttribute('aria-describedby', 'pseudo2-brand-tooltip');
  const letter = document.createElement('span'); letter.textContent = 'P'; letter.setAttribute('aria-hidden', 'true');
  const number = document.createElement('sub'); number.textContent = '2'; number.setAttribute('aria-hidden', 'true');
  const tooltip = document.createElement('span'); tooltip.className = 'editor-logo-tooltip'; tooltip.id = 'pseudo2-brand-tooltip';
  tooltip.role = 'tooltip'; tooltip.textContent = name;
  logo.append(letter, number, tooltip); header.append(logo);
  let footer = shell.querySelector<HTMLElement>(':scope > footer');
  if (!footer) {
    footer = document.createElement('footer'); footer.className = 'footer-bar';
    const hint = document.createElement('span'); hint.textContent = `${RUN_EDITOR_SHORTCUT.hint}: ausf\u00fchren`;
    footer.append(hint); shell.append(footer);
  }
  footer.classList.add('editor-statusbar');
  const status = toolbar.querySelector<HTMLElement>('#save-status'); if (status) footer.append(status);
  const version = brand.querySelector<HTMLElement>('#language-version'); if (version) footer.append(version);
  const frame = document.createElement('div'); frame.className = 'editor-header';
  brand.remove(); shell.prepend(frame); frame.append(header, toolbar); shell.classList.add('has-compact-editor-header');
}

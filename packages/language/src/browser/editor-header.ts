/**
 * @file editor-header.ts
 * @brief Kompakte Pseudo2-Kopfzeile mit Symbol, Tooltip und sichtbarer Sprachversion.
 * @author Abdul
 */

import { menuShortcutLabel } from './editor-menu.js';
import { RUN_EDITOR_SHORTCUT, WORKSPACE_SHORTCUTS } from './editor-shortcuts.js';

/** Beschreibt nur die Darstellung; vorhandene Buttons behalten ihre Eventhandler und Zustaende. */
interface ToolbarAction {
  ids: readonly string[];
  name: string;
  label: string;
  glyph?: number;
  badge?: number;
  hint?: string;
}

/** Codicons aus dem bereits von Monaco und dem Offline-Bundle verwendeten Font. */
const ACTIONS: readonly ToolbarAction[] = [
  { ids: ['validate-button'], name: 'validate', label: 'Validieren', glyph: 0xec5e, badge: 0xeab2 },
  { ids: ['generate-button'], name: 'generate', label: 'Generieren', glyph: 0xeae9, badge: 0xea9c },
  { ids: ['pretty-button'], name: 'pretty', label: 'Pretty Print', glyph: 0xebcf },
  { ids: ['run-button', 'button-execute'], name: 'run', label: 'Ausf\u00fchren', glyph: 0xeb2c, hint: RUN_EDITOR_SHORTCUT.hint },
  { ids: ['debug-button', 'button-debug'], name: 'debug', label: 'Debuggen', glyph: 0xead8 },
  { ids: ['trace-button'], name: 'trace', label: 'Trace aufzeichnen' },
  { ids: ['save-button', 'button-save'], name: 'save', label: 'Speichern', glyph: 0xeb4b, hint: menuShortcutLabel(WORKSPACE_SHORTCUTS.saveFile) }
];

/** Gemeinsame Masse fuer Offline-Editor, JavaScript-Runner und Workbench. */
const STYLE = `
.app-shell.has-compact-editor-header{grid-template-rows:auto auto minmax(0,1fr) auto}
.editor-titlebar{display:flex;flex:none;align-items:center;min-width:0;min-height:31px;height:31px;box-sizing:border-box;padding:0 12px;color:#fff;background:#181818;border-bottom:1px solid #303036}
.editor-logo{position:relative;display:inline-flex;flex:none;align-items:center;justify-content:center;width:27px;height:25px;box-sizing:border-box;margin-right:9px;border:1px solid #515151;border-radius:4px;background:#252526;color:#f7f7f7;font:700 14px Arial,sans-serif;cursor:help}
.editor-logo sub{position:static;align-self:flex-end;margin-bottom:4px;color:#ed64ad;font:700 11px Arial,sans-serif}
.editor-logo:focus-visible{outline:1px solid #007fd4;outline-offset:2px}
.editor-logo-tooltip{position:absolute;z-index:11000;left:0;top:calc(100% + 7px);padding:6px 9px;border:1px solid #555;border-radius:4px;background:#252526;color:#eee;box-shadow:0 3px 10px #0006;font:12px 'Segoe UI',Arial,sans-serif;white-space:nowrap;visibility:hidden;opacity:0;pointer-events:none}
.editor-logo:hover .editor-logo-tooltip,.editor-logo:focus .editor-logo-tooltip{visibility:visible;opacity:1}
.editor-titlebar .editor-menubar{flex:1;min-width:0;max-width:none;min-height:30px;height:30px;padding:0;border:0;background:transparent}
.editor-titlebar>#language-version{flex:none;margin-left:auto;padding:1px 5px;border:1px solid #454545;border-radius:3px;color:#aaa;font:11px Arial,sans-serif;white-space:nowrap}
.editor-titlebar .editor-menubar+#language-version{margin-left:8px}
.has-compact-editor-header>.toolbar{flex:none;min-height:37px;gap:0;justify-content:flex-end;padding:4px 14px}
.has-compact-editor-header>.toolbar .toolbar-actions{gap:6px;min-width:0;justify-content:flex-end}
.has-compact-editor-header>.toolbar .toolbar-actions button{min-height:28px;height:28px;padding:0 11px;font-size:12px}
.has-compact-editor-header>.toolbar .status-pill:empty{display:none}
.has-compact-editor-header>.toolbar .toolbar-actions button.editor-action{--action-bg:#292929;position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;width:32px;min-width:32px;height:30px;min-height:30px;padding:0;border-radius:4px;border-color:#505054!important;background:var(--action-bg)!important;color:#eee!important}
.has-compact-editor-header>.toolbar .toolbar-actions button.editor-action:hover:not(:disabled){--action-bg:#3a3a3d;border-color:#777!important}
.has-compact-editor-header>.toolbar .toolbar-actions button.editor-action:focus-visible{outline:1px solid #007fd4;outline-offset:1px}
.has-compact-editor-header>.toolbar .toolbar-actions button.editor-action:disabled{opacity:.42;filter:grayscale(1);cursor:default}
.editor-action-icon{position:relative;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;pointer-events:none}
.editor-action-codicon{font:normal normal normal 20px/1 codicon!important;text-transform:none!important;-webkit-font-smoothing:antialiased}
.editor-action-badge{position:absolute;right:-1px;bottom:0;padding:0 1px;border-radius:2px;background:var(--action-bg);font-size:13px!important}
[data-editor-action=run]>.editor-action-icon,[data-editor-action=debug]>.editor-action-icon,[data-editor-action=validate] .editor-action-badge{color:#4ecb46}
.editor-action-trace{gap:3px}
.editor-action-trace::before{content:'';position:absolute;left:2px;right:2px;top:11px;border-top:1.5px solid currentColor}
.editor-action-step{position:relative;width:5px;height:6px;border:1.5px solid currentColor;background:var(--action-bg)}
.editor-action-record{position:absolute;top:1px;right:1px;width:5px;height:5px;border-radius:50%;background:#ff4a4a}
@media(max-width:700px){.has-compact-editor-header>.toolbar{align-items:center;flex-direction:row}.editor-titlebar{padding:0 8px}.has-compact-editor-header>.toolbar .toolbar-actions{max-width:100%}}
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
    if (action.glyph !== undefined) {
      const glyph = document.createElement('span'); glyph.className = 'editor-action-codicon';
      glyph.textContent = String.fromCodePoint(action.glyph); icon.append(glyph);
    } else {
      icon.classList.add('editor-action-trace');
      for (let index = 0; index < 3; index++) {
        const step = document.createElement('span'); step.className = 'editor-action-step'; icon.append(step);
      }
      const record = document.createElement('span'); record.className = 'editor-action-record'; icon.append(record);
    }
    if (action.badge !== undefined) {
      const badge = document.createElement('span'); badge.className = 'editor-action-codicon editor-action-badge';
      badge.textContent = String.fromCodePoint(action.badge); icon.append(badge);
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
 * Der volle Editionsname bleibt als Hover-/Fokustooltip und fuer Screenreader
 * erhalten. Wiederholte Aufrufe aendern die bestehende Kopfzeile nicht.
 * @param shell App-Huelle mit der bisherigen Toolbar und ihrem Brand-Element.
 */
export function installCompactEditorHeader(shell: HTMLElement): void {
  if (shell.querySelector('.editor-titlebar')) return;
  const toolbar = shell.querySelector<HTMLElement>(':scope > .toolbar');
  const brand = toolbar?.querySelector<HTMLElement>('.brand');
  if (!toolbar || !brand) return;
  if (!document.getElementById('pseudo2-editor-header-style')) {
    const style = document.createElement('style'); style.id = 'pseudo2-editor-header-style'; style.textContent = STYLE; document.head.append(style);
  }
  installActionIcons(toolbar);
  const name = brand.querySelector('strong,b')?.textContent?.trim() || 'Pseudo2';
  const header = document.createElement('header'); header.className = 'editor-titlebar'; header.setAttribute('aria-label', 'Pseudo2');
  const logo = document.createElement('span'); logo.className = 'editor-logo'; logo.tabIndex = 0;
  logo.role = 'img'; logo.setAttribute('aria-label', 'Pseudo2'); logo.setAttribute('aria-describedby', 'pseudo2-brand-tooltip');
  const letter = document.createElement('span'); letter.textContent = 'P'; letter.setAttribute('aria-hidden', 'true');
  const number = document.createElement('sub'); number.textContent = '2'; number.setAttribute('aria-hidden', 'true');
  const tooltip = document.createElement('span'); tooltip.className = 'editor-logo-tooltip'; tooltip.id = 'pseudo2-brand-tooltip';
  tooltip.role = 'tooltip'; tooltip.textContent = name;
  logo.append(letter, number, tooltip); header.append(logo);
  const version = brand.querySelector<HTMLElement>('#language-version'); if (version) header.append(version);
  brand.remove(); shell.prepend(header); shell.classList.add('has-compact-editor-header');
}

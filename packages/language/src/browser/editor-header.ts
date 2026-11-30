/**
 * @file editor-header.ts
 * @brief Kompakte Pseudo2-Kopfzeile mit Symbol, Tooltip und sichtbarer Sprachversion.
 * @author Abdul
 */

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
@media(max-width:700px){.has-compact-editor-header>.toolbar{align-items:center;flex-direction:row}.editor-titlebar{padding:0 8px}.has-compact-editor-header>.toolbar .toolbar-actions{max-width:100%}}
`;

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

/** Gemeinsame Farbpaletten und gespeicherte Designauswahl der Webeditoren. */
export type EditorTheme = 'light' | 'dark';

const STORAGE_KEY = 'pseudo2.editor.theme';
const CHANGE_EVENT = 'pseudo2-theme-change';
const STYLE = `
:root {
  color-scheme: light;
  --ps2-background:#f3f3f3; --ps2-surface:#ededed; --ps2-editor:#fff;
  --ps2-output:#fff; --ps2-gutter:#f5f5f5; --ps2-input:#fff;
  --ps2-text:#202020; --ps2-muted:#616161; --ps2-border:#ccc;
  --ps2-hover:#e3e5e8; --ps2-selection:#cce8ff;
  --ps2-button:#f6f6f6; --ps2-button-hover:#e3e3e3;
  --ps2-error:#b3152b; --ps2-error-bg:#fde9ec;
  --ps2-warning:#845200; --ps2-warning-bg:#fff3d6;
  --ps2-info:#185c94; --ps2-info-bg:#e7f2fb; --ps2-success:#087a42;
  --ps2-keyword:#af00db; --ps2-string:#a31515; --ps2-number:#098658;
  --ps2-comment:#008000; --ps2-annotation:#855300; --ps2-operator:#7c2067;
  --ps2-line-number:#6e6e6e; --ps2-trace-bg:#e5f4ff; --ps2-trace-text:#075480;
  --ps2-variable:#a30f62; --ps2-link:#006ab1;
}
:root[data-editor-theme=dark],
:root[data-editor-theme=light] :is(.editor-header,.project-activity,.project-explorer,.project-tabs,
  .project-empty,.project-menu,.project-dialog,.result-pane,.variables-pane,.output-pane,.graph-pane,
  .pane-heading,.pane-restore,.pane-fullscreen-output),
:root[data-editor-theme=light] .app-shell:has(#monaco-editor-root) .editor-pane .pane-header {
  color-scheme: dark;
  --ps2-background:#181818; --ps2-surface:#252526; --ps2-editor:#1f1f1f;
  --ps2-output:#111; --ps2-gutter:#1f1f1f; --ps2-input:#3c3c3c;
  --ps2-text:#e6e6e6; --ps2-muted:#aaa; --ps2-border:#454545;
  --ps2-hover:#37373d; --ps2-selection:#04395e;
  --ps2-button:#292929; --ps2-button-hover:#3a3a3d;
  --ps2-error:#ff9d9d; --ps2-error-bg:#44292e;
  --ps2-warning:#e5bf74; --ps2-warning-bg:#44391e;
  --ps2-info:#80c5df; --ps2-info-bg:#203747; --ps2-success:#73ce94;
  --ps2-keyword:#d895ee; --ps2-string:#ce9178; --ps2-number:#b5cea8;
  --ps2-comment:#6a9955; --ps2-annotation:#d7ba7d; --ps2-operator:#d4d4d4;
  --ps2-line-number:#858585; --ps2-trace-bg:#233e51; --ps2-trace-text:#9cdcfe;
  --ps2-variable:#ec4aa8; --ps2-link:#75beff;
}
:root[data-editor-theme=light] .pane-separator {background:#2b2b2b}
:root[data-editor-theme=light] .app-shell:has(#monaco-editor-root) .editor-pane .pane-header {background:var(--ps2-background)}
:root[data-editor-theme=light] .editor-stack {
  --ps2-keyword:#b00078; --ps2-string:#087a42; --ps2-number:#0059a8;
  --ps2-comment:#69726d; --ps2-annotation:#9a5b00;
}
:root[data-editor-theme=light] #line-numbers {color:#777}
.editor-header .toolbar-actions button.editor-theme-toggle {
  display:inline-flex;align-items:center;justify-content:center;flex:none;
  width:32px;min-width:32px;height:30px;min-height:30px;padding:0;
  color:var(--ps2-text);background:var(--ps2-button);border-color:var(--ps2-border);
}
.editor-theme-toggle span {font:normal normal normal 20px/1 codicon;pointer-events:none}
`;

export function getEditorTheme(): EditorTheme {
  const active = document.documentElement.dataset.editorTheme;
  if (active === 'light' || active === 'dark') return active;
  try { return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'; }
  catch { return 'light'; }
}

/** Die Auswahl bleibt auch bei gesperrtem Browserspeicher in der offenen Seite wirksam. */
export function setEditorTheme(theme: EditorTheme): void {
  document.documentElement.dataset.editorTheme = theme;
  try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* Speichern ist optional. */ }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function toggleEditorTheme(): void {
  setEditorTheme(getEditorTheme() === 'light' ? 'dark' : 'light');
}

export function onEditorThemeChange(listener: (theme: EditorTheme) => void): () => void {
  const change = () => listener(getEditorTheme());
  window.addEventListener(CHANGE_EVENT, change);
  return () => window.removeEventListener(CHANGE_EVENT, change);
}

/** Initialisiert vor dem Aufbau von Kopfzeile und Editor dieselbe gespeicherte Palette. */
export function installEditorTheme(): void {
  if (!document.getElementById('pseudo2-editor-theme-style')) {
    const style = document.createElement('style'); style.id = 'pseudo2-editor-theme-style';
    style.textContent = STYLE; document.head.append(style);
  }
  document.documentElement.dataset.editorTheme = getEditorTheme();
}

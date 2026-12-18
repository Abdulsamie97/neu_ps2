/**
 * @file editor-shortcuts.ts
 * @brief Eigene Tastaturbelegungen der Browser-Editoren ausserhalb des Debuggers.
 * @author Abdul
 */

import { createShortcutHandler, shortcutLabel, type KeyBinding } from './keyboard-bindings.js';
import { executeTextareaCommand } from './textarea-commands.js';
export { refreshTextareaSearch } from './textarea-commands.js';

type EditorKey = Pick<KeyboardEvent, 'altKey' | 'code' | 'ctrlKey' | 'isComposing' | 'key' | 'metaKey' | 'shiftKey'>;
type TextareaAction = 'toggleLineComments' | 'showCompletions' | 'nextCompletion' | 'previousCompletion'
  | 'acceptCompletion' | 'dismissCompletions' | 'indent' | 'run';

const runKey = 'F5';
export const RUN_EDITOR_SHORTCUT = {
  hint: `Strg/Cmd+${runKey}`,
  aria: `Control+${runKey} Meta+${runKey}`,
  binding: { code: runKey, primary: true } as const
};

/** Die Hauptbelegung folgt VS Code; reservierte Browserbefehle behalten Alternativen. */
export const WORKSPACE_SHORTCUTS = {
  newFile: { code: 'KeyN', primary: true },
  openFiles: { code: 'KeyO', primary: true },
  saveFile: { code: 'KeyS', primary: true },
  saveAs: { code: 'KeyS', primary: true, shift: true },
  saveWorkspace: { code: 'KeyK', primary: true, then: { code: 'KeyS' } },
  closeEditor: { code: 'KeyW', primary: true },
  closeAll: { code: 'KeyK', primary: true, then: { code: 'KeyW', primary: true } },
  openFolder: { code: 'KeyK', primary: true, then: { code: 'KeyO', primary: true } },
  reopen: { code: 'KeyT', primary: true, shift: true },
  quickOpen: { code: 'KeyP', primary: true },
  nextEditor: { code: 'Tab', primary: true },
  previousEditor: { code: 'Tab', primary: true, shift: true },
  explorer: { code: 'KeyB', primary: true },
  focusExplorer: { code: 'KeyE', primary: true, shift: true },
  goToLine: { code: 'KeyG', primary: true },
  debugView: { code: 'KeyD', primary: true, shift: true },
  problems: { code: 'KeyM', primary: true, shift: true },
  output: { code: 'KeyU', primary: true, shift: true },
  shortcuts: { code: 'KeyK', primary: true, then: { code: 'KeyS', primary: true } },
  commands: { code: 'KeyP', primary: true, shift: true },
  zen: { code: 'KeyK', primary: true, then: { code: 'KeyZ' } }
} as const;

export const BROWSER_WORKSPACE_SHORTCUTS = {
  newFile: { code: 'KeyN', primary: true, alt: true },
  openFiles: { code: 'KeyO', primary: true, alt: true },
  closeEditor: { code: 'KeyW', primary: true, alt: true }
} as const;

export type EditorEditCommand = 'undo' | 'redo' | 'cut' | 'copy' | 'paste' | 'selectAll' | 'selectLine' | 'toggleComment'
  | 'addComment' | 'removeComment' | 'blockComment' | 'lineBelow' | 'lineAbove' | 'moveLineUp' | 'moveLineDown'
  | 'copyLineUp' | 'copyLineDown' | 'deleteLine' | 'indentLine' | 'outdentLine' | 'trimWhitespace'
  | 'matchingBracket' | 'find' | 'replace' | 'findNext' | 'findPrevious';

export const EDITOR_EDIT_BINDINGS: readonly { label: string; command: EditorEditCommand; shortcut: KeyBinding; alternatives?: KeyBinding[] }[] = [
  { label: 'Zeile darunter einfügen', command: 'lineBelow', shortcut: { code: 'Enter', primary: true } },
  { label: 'Zeile darüber einfügen', command: 'lineAbove', shortcut: { code: 'Enter', primary: true, shift: true } },
  { label: 'Zeile nach oben verschieben', command: 'moveLineUp', shortcut: { code: 'ArrowUp', alt: true } },
  { label: 'Zeile nach unten verschieben', command: 'moveLineDown', shortcut: { code: 'ArrowDown', alt: true } },
  { label: 'Zeile nach oben kopieren', command: 'copyLineUp', shortcut: { code: 'ArrowUp', alt: true, shift: true } },
  { label: 'Zeile nach unten kopieren', command: 'copyLineDown', shortcut: { code: 'ArrowDown', alt: true, shift: true } },
  { label: 'Zeile löschen', command: 'deleteLine', shortcut: { code: 'KeyK', primary: true, shift: true } },
  { label: 'Zeile auswählen', command: 'selectLine', shortcut: { code: 'KeyL', primary: true } },
  { label: 'Einrücken', command: 'indentLine', shortcut: { code: 'BracketRight', primary: true } },
  { label: 'Ausrücken', command: 'outdentLine', shortcut: { code: 'BracketLeft', primary: true } },
  { label: 'Zeilenkommentare umschalten', command: 'toggleComment', shortcut: { code: 'Slash', primary: true }, alternatives: [{ code: '#', primary: true }] },
  { label: 'Zeilenkommentare hinzufügen', command: 'addComment', shortcut: { code: 'KeyK', primary: true, then: { code: 'KeyC', primary: true } } },
  { label: 'Zeilenkommentare entfernen', command: 'removeComment', shortcut: { code: 'KeyK', primary: true, then: { code: 'KeyU', primary: true } } },
  { label: 'Blockkommentar umschalten', command: 'blockComment', shortcut: { code: 'KeyA', alt: true, shift: true } },
  { label: 'Leerzeichen am Zeilenende entfernen', command: 'trimWhitespace', shortcut: { code: 'KeyK', primary: true, then: { code: 'KeyX', primary: true } } },
  { label: 'Zur passenden Klammer', command: 'matchingBracket', shortcut: { code: 'Backslash', primary: true, shift: true } },
  { label: 'Suchen', command: 'find', shortcut: { code: 'KeyF', primary: true } },
  { label: 'Ersetzen', command: 'replace', shortcut: { code: 'KeyH', primary: true } },
  { label: 'Nächster Treffer', command: 'findNext', shortcut: { code: 'F3' } },
  { label: 'Vorheriger Treffer', command: 'findPrevious', shortcut: { code: 'F3', shift: true } }
];

/** Gemeinsame Editorbelegungen fuer die Hilfe, ohne abweichende zweite Keymap. */
export const EDITOR_SHORTCUT_HELP = [
  ...EDITOR_EDIT_BINDINGS.map(({ label, shortcut }) => ({ label, keys: shortcutLabel(shortcut) })),
  { label: 'Ausf\u00fchren', keys: RUN_EDITOR_SHORTCUT.hint },
  { label: 'Kommentar-Kürzel auf deutscher Tastatur', keys: 'Strg/Cmd+# oder Strg/Cmd+Umschalt+7' },
  { label: 'Autovervollst\u00e4ndigung', keys: 'Strg/Cmd+Leertaste oder Strg/Cmd+I' },
  { label: 'Vorschlag ausw\u00e4hlen / \u00fcbernehmen / schlie\u00dfen', keys: 'Pfeil auf/ab / Enter oder Tab / Escape' },
  { label: 'Einr\u00fccken / Ausrücken', keys: 'Tab / Umschalt+Tab' },
  { label: 'R\u00fcckg\u00e4ngig / Wiederholen', keys: 'Strg/Cmd+Z / Strg+Y oder Cmd+Umschalt+Z' },
  { label: 'Ausschneiden / Kopieren / Einf\u00fcgen', keys: 'Strg/Cmd+X / C / V' },
  { label: 'Alles ausw\u00e4hlen', keys: 'Strg/Cmd+A' },
  { label: 'Zeilenanfang / Zeilenende', keys: 'Pos1 / Ende (macOS: Cmd+Pfeil links/rechts)' },
  { label: 'Text markieren', keys: 'Umschalt+Pfeiltasten' },
  { label: 'Editor-Vollbild beenden', keys: 'Escape' }
] as const;

/**
 * Fuehrt native Textarea-Aktionen mit bestehendem Undo-Verlauf aus. Clipboard-
 * Zugriffe erfordern Browserfreigaben; bei deren Ablehnung zeigt die Menueleiste
 * den Fehler, waehrend Strg/Cmd+C/V weiterhin direkt im Editor benutzt werden kann.
 * @param isCurrent Prueft die Dokumentrevision des Adapters, auch nach Wechseln
 * zwischen Dateien mit identischem Text. Veraltete Clipboardaktionen werden abgebrochen.
 */
export async function executeTextareaEdit(
  editor: HTMLTextAreaElement, command: Exclude<EditorEditCommand, 'toggleComment'>,
  isCurrent: () => boolean = () => true
): Promise<void> {
  editor.focus();
  if (!['undo', 'redo', 'cut', 'copy', 'paste', 'selectAll', 'selectLine'].includes(command)) {
    executeTextareaCommand(editor, command); return;
  }
  if (command === 'selectAll') { editor.select(); return; }
  if (command === 'selectLine') {
    const start = editor.selectionStart === 0 ? 0 : editor.value.lastIndexOf('\n', editor.selectionStart - 1) + 1;
    const end = editor.value.indexOf('\n', editor.selectionEnd);
    editor.setSelectionRange(start, end === -1 ? editor.value.length : end + 1); return;
  }
  if (command === 'undo' || command === 'redo') { document.execCommand(command); return; }
  const source = editor.value, start = editor.selectionStart, end = editor.selectionEnd;
  const ensureCurrent = () => {
    if (!isCurrent() || !editor.isConnected || editor.disabled || editor.readOnly || editor.value !== source
      || editor.selectionStart !== start || editor.selectionEnd !== end || editor.ownerDocument.activeElement !== editor) {
      throw new Error('Der Editor wurde inzwischen ge\u00e4ndert. Bitte die Aktion erneut ausf\u00fchren.');
    }
  };
  if (command === 'copy' || command === 'cut') {
    let copyStart = start, copyEnd = end;
    if (start === end) {
      copyStart = start === 0 ? 0 : source.lastIndexOf('\n', start - 1) + 1;
      const next = source.indexOf('\n', start);
      copyEnd = next === -1 ? source.length : next + 1;
      editor.setSelectionRange(copyStart, copyEnd);
    }
    const copied = document.execCommand(command);
    if (start === end && (command === 'copy' || !copied)) editor.setSelectionRange(start, end);
    if (copied) return;
    if (!navigator.clipboard?.writeText) throw new Error('Die Zwischenablage ist hier nicht freigegeben. Bitte Strg/Cmd+C oder Strg/Cmd+X im Editor verwenden.');
    await navigator.clipboard.writeText(source.slice(copyStart, copyEnd));
    if (command === 'copy') return;
    ensureCurrent();
    editor.setRangeText('', copyStart, copyEnd, 'start');
  } else {
    if (!navigator.clipboard?.readText) throw new Error('Die Zwischenablage ist hier nicht freigegeben. Bitte Strg/Cmd+V im Editor verwenden.');
    const text = await navigator.clipboard.readText();
    ensureCurrent();
    if (document.execCommand('insertText', false, text)) return;
    editor.setRangeText(text, start, end, 'end');
  }
  editor.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Erkennt Strg/Cmd mit / oder # sowie / über Umschalt+7. */
export function isLineCommentShortcut(event: EditorKey): boolean {
  return (event.ctrlKey || event.metaKey) && !event.altKey && !event.isComposing
    && (event.key === '/' || event.key === '#' || (event.shiftKey && event.code === 'Digit7'));
}

/** Laesst eine offene Vorschlagsliste Tab und Enter vor der Texteingabe behandeln. */
function findTextareaAction(event: EditorKey, completionsOpen: boolean): TextareaAction | undefined {
  const command = event.ctrlKey || event.metaKey;
  if (isLineCommentShortcut(event)) return 'toggleLineComments';
  if (command && !event.altKey && !event.shiftKey && (event.code === 'Space' || event.code === 'KeyI')) return 'showCompletions';
  if (completionsOpen) {
    if (event.key === 'ArrowDown' && !command && !event.altKey) return 'nextCompletion';
    if (event.key === 'ArrowUp' && !command && !event.altKey) return 'previousCompletion';
    if (event.key === 'Tab' && !command && !event.altKey || event.key === 'Enter' && !command && !event.altKey) return 'acceptCompletion';
    if (event.key === 'Escape') return 'dismissCompletions';
  }
  if (event.key === 'Tab' && !command && !event.altKey) return 'indent';
  if (event.key === runKey && command && !event.shiftKey && !event.altKey) return 'run';
  return undefined;
}

/**
 * @brief Bindet die Tastatur der Textarea an die Aktionen des Einzeldatei-Editors.
 * @param editor Empfaengt die Tastendruecke aus dem Quelltext.
 * @param completionsOpen Liefert den aktuellen Sichtbarkeitszustand der Vorschlagsliste.
 * @param actions Fuehrt die gewaehlte Aktion aus, ohne die Tastenbelegung zu kennen.
 */
export function installTextareaEditorShortcuts(
  editor: HTMLTextAreaElement,
  completionsOpen: () => boolean,
  actions: Record<TextareaAction, () => void> & { edit?: (command: EditorEditCommand) => void }
): void {
  const bindings = EDITOR_EDIT_BINDINGS.map(binding => ({ shortcut: binding.shortcut, run: () => actions.edit?.(binding.command) }));
  const keyboard = createShortcutHandler(() => bindings);
  editor.addEventListener('blur', keyboard.reset);
  for (const name of ['copy', 'cut'] as const) editor.addEventListener(name, event => {
    if (editor.selectionStart !== editor.selectionEnd || !event.clipboardData || name === 'cut' && editor.readOnly) return;
    const start = editor.selectionStart === 0 ? 0 : editor.value.lastIndexOf('\n', editor.selectionStart - 1) + 1;
    const next = editor.value.indexOf('\n', editor.selectionStart);
    event.clipboardData.setData('text/plain', editor.value.slice(start, next < 0 ? editor.value.length : next) + '\n');
    event.preventDefault(); if (name === 'cut') actions.edit?.('deleteLine');
  });
  editor.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.getModifierState?.('AltGraph')) return;
    if (event.key === 'Tab' && event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey && !completionsOpen()) {
      event.preventDefault(); actions.edit?.('outdentLine'); return;
    }
    const action = findTextareaAction(event, completionsOpen());
    if (!action) { keyboard.keydown(event); return; }
    event.preventDefault();
    if (action !== 'toggleLineComments' || !event.repeat) actions[action]();
  });
}

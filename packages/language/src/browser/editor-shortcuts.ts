/**
 * @file editor-shortcuts.ts
 * @brief Eigene Tastaturbelegungen der Browser-Editoren ausserhalb des Debuggers.
 * @author Abdul
 */

type EditorKey = Pick<KeyboardEvent, 'altKey' | 'code' | 'ctrlKey' | 'isComposing' | 'key' | 'metaKey' | 'shiftKey'>;
type TextareaAction = 'toggleLineComments' | 'showCompletions' | 'nextCompletion' | 'previousCompletion'
  | 'acceptCompletion' | 'dismissCompletions' | 'indent' | 'run';

const runKey = 'Enter';
export const RUN_EDITOR_SHORTCUT = {
  hint: `Strg/Cmd+${runKey}`,
  aria: `Control+${runKey} Meta+${runKey}`
};

/** App-Kuerzel vermeiden reservierte Browseraktionen wie Strg+N oder Strg+W. */
export const WORKSPACE_SHORTCUTS = {
  newFile: { code: 'KeyN', primary: true, alt: true },
  openFiles: { code: 'KeyO', primary: true, alt: true },
  saveFile: { code: 'KeyS', primary: true },
  saveWorkspace: { code: 'KeyS', primary: true, shift: true },
  closeEditor: { code: 'KeyW', primary: true, alt: true }
} as const;

/** Gemeinsame Editorbelegungen fuer die Hilfe, ohne abweichende zweite Keymap. */
export const EDITOR_SHORTCUT_HELP = [
  { label: 'Ausf\u00fchren', keys: RUN_EDITOR_SHORTCUT.hint },
  { label: 'Zeilenkommentare umschalten', keys: 'Strg/Cmd+/ (deutsche Tastatur: Strg/Cmd+Umschalt+7)' },
  { label: 'Autovervollst\u00e4ndigung', keys: 'Strg/Cmd+Leertaste' },
  { label: 'Vorschlag ausw\u00e4hlen / \u00fcbernehmen / schlie\u00dfen', keys: 'Pfeil auf/ab / Enter oder Tab / Escape' },
  { label: 'Einr\u00fccken', keys: 'Tab' },
  { label: 'R\u00fcckg\u00e4ngig / Wiederholen', keys: 'Strg/Cmd+Z / Strg+Y oder Cmd+Umschalt+Z' },
  { label: 'Ausschneiden / Kopieren / Einf\u00fcgen', keys: 'Strg/Cmd+X / C / V' },
  { label: 'Alles ausw\u00e4hlen', keys: 'Strg/Cmd+A' },
  { label: 'Zeilenanfang / Zeilenende', keys: 'Pos1 / Ende (macOS: Cmd+Pfeil links/rechts)' },
  { label: 'Text markieren', keys: 'Umschalt+Pfeiltasten' },
  { label: 'Editor-Vollbild beenden', keys: 'Escape' }
] as const;

/** Standardaktionen, die Textarea und Monaco ueber dieselben Menues anbieten. */
export type EditorEditCommand = 'undo' | 'redo' | 'cut' | 'copy' | 'paste' | 'selectAll' | 'selectLine' | 'toggleComment';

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
    if (document.execCommand(command)) return;
    if (!navigator.clipboard?.writeText) throw new Error('Die Zwischenablage ist hier nicht freigegeben. Bitte Strg/Cmd+C oder Strg/Cmd+X im Editor verwenden.');
    await navigator.clipboard.writeText(source.slice(start, end));
    if (command === 'copy') return;
    ensureCurrent();
    editor.setRangeText('', start, end, 'start');
  } else {
    if (!navigator.clipboard?.readText) throw new Error('Die Zwischenablage ist hier nicht freigegeben. Bitte Strg/Cmd+V im Editor verwenden.');
    const text = await navigator.clipboard.readText();
    ensureCurrent();
    if (document.execCommand('insertText', false, text)) return;
    editor.setRangeText(text, start, end, 'end');
  }
  editor.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Erkennt Strg/Cmd + Slash, auch wenn Slash ueber Umschalt+7 eingegeben wird. */
export function isLineCommentShortcut(event: EditorKey): boolean {
  return (event.ctrlKey || event.metaKey) && !event.altKey && !event.isComposing
    && (event.key === '/' || (event.shiftKey && event.code === 'Digit7'));
}

/** Laesst eine offene Vorschlagsliste Tab und Enter vor der Texteingabe behandeln. */
function findTextareaAction(event: EditorKey, completionsOpen: boolean): TextareaAction | undefined {
  const command = event.ctrlKey || event.metaKey;
  if (isLineCommentShortcut(event)) return 'toggleLineComments';
  if (command && event.code === 'Space') return 'showCompletions';
  if (completionsOpen) {
    if (event.key === 'ArrowDown') return 'nextCompletion';
    if (event.key === 'ArrowUp') return 'previousCompletion';
    if (event.key === 'Tab' || (event.key === 'Enter' && !command)) return 'acceptCompletion';
    if (event.key === 'Escape') return 'dismissCompletions';
  }
  if (event.key === 'Tab') return 'indent';
  if (event.key === runKey && command) return 'run';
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
  actions: Record<TextareaAction, () => void>
): void {
  editor.addEventListener('keydown', event => {
    const action = findTextareaAction(event, completionsOpen());
    if (!action) return;
    event.preventDefault();
    if (action !== 'toggleLineComments' || !event.repeat) actions[action]();
  });
}

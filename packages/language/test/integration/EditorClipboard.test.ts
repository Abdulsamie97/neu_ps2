/**
 * @file EditorClipboard.test.ts
 * @brief Prueft asynchrone Clipboardaktionen ohne fremde Dokumente zu veraendern.
 * @author Abdul
 */
import { afterEach, expect, test, vi } from 'vitest';
import { executeTextareaEdit } from '../../src/browser/editor-shortcuts.js';

afterEach(() => vi.unstubAllGlobals());

/** Stellt Textarea-Zustand und Clipboard kontrollierbar ohne Browserrechte bereit. */
function fixture() {
  const document = { activeElement: undefined as unknown, execCommand: vi.fn(() => false) };
  const clipboard = { readText: vi.fn(async () => '9'), writeText: vi.fn(async (_text: string) => {}) };
  const editor = Object.assign(new EventTarget(), {
    value: 'print 1', selectionStart: 6, selectionEnd: 7, disabled: false, readOnly: false,
    isConnected: true, ownerDocument: document, focus: vi.fn(), setRangeText: vi.fn(), setSelectionRange: vi.fn()
  });
  editor.focus.mockImplementation(() => { document.activeElement = editor; });
  editor.setSelectionRange.mockImplementation((start: number, end: number) => { editor.selectionStart = start; editor.selectionEnd = end; });
  editor.setRangeText.mockImplementation((text: string, start: number, end: number) => {
    editor.value = editor.value.slice(0, start) + text + editor.value.slice(end);
    editor.selectionStart = editor.selectionEnd = start + text.length;
  });
  const input = vi.fn(); editor.addEventListener('input', input);
  vi.stubGlobal('document', document); vi.stubGlobal('navigator', { clipboard });
  return { editor, document, clipboard, input, target: editor as unknown as HTMLTextAreaElement };
}

test('pastes into the captured selection and notifies the workspace once', async () => {
  const { editor, target, input } = fixture();
  await executeTextareaEdit(target, 'paste');
  expect(editor.value).toBe('print 9');
  expect(input).toHaveBeenCalledOnce();
});

test('cuts only after writing the original selection to the clipboard', async () => {
  const { editor, target, clipboard, input } = fixture();
  await executeTextareaEdit(target, 'cut');
  expect(clipboard.writeText).toHaveBeenCalledWith('1');
  expect(editor.value).toBe('print ');
  expect(input).toHaveBeenCalledOnce();
});

test.each(['copy', 'cut'] as const)('verarbeitet ohne Auswahl die gesamte aktuelle Zeile: %s', async command => {
  const { editor, target, clipboard } = fixture();
  editor.selectionEnd = editor.selectionStart;
  await executeTextareaEdit(target, command);
  expect(clipboard.writeText).toHaveBeenCalledWith('print 1');
  expect(editor.value).toBe(command === 'copy' ? 'print 1' : '');
  if (command === 'copy') expect(editor.selectionStart).toBe(6);
});

test.each(['paste', 'cut'] as const)('rejects delayed %s after a document revision change, even with identical text', async command => {
  const { editor, target, clipboard, input } = fixture();
  let finish!: (text: string) => void;
  const pending = new Promise<string>(resolve => { finish = resolve; });
  clipboard.readText.mockReturnValue(pending);
  clipboard.writeText.mockImplementation(() => pending.then(() => {}));
  let current = true;
  const action = executeTextareaEdit(target, command, () => current);
  const rejected = expect(action).rejects.toThrow(/inzwischen ge\u00e4ndert/);
  current = false; finish('9');
  await rejected;
  expect(editor.value).toBe('print 1');
  expect(editor.setRangeText).not.toHaveBeenCalled();
  expect(input).not.toHaveBeenCalled();
});

test.each(['source', 'selection', 'focus', 'readOnly', 'detached'] as const)('rejects delayed paste after changing %s', async change => {
  const { editor, target, document, clipboard, input } = fixture();
  let finish!: (text: string) => void;
  clipboard.readText.mockReturnValue(new Promise<string>(resolve => { finish = resolve; }));
  const action = executeTextareaEdit(target, 'paste');
  const rejected = expect(action).rejects.toThrow(/inzwischen ge\u00e4ndert/);
  if (change === 'source') editor.value = 'print 2';
  else if (change === 'selection') editor.selectionStart = 0;
  else if (change === 'focus') document.activeElement = {};
  else if (change === 'readOnly') editor.readOnly = true;
  else editor.isConnected = false;
  finish('9'); await rejected;
  expect(editor.setRangeText).not.toHaveBeenCalled();
  expect(input).not.toHaveBeenCalled();
});

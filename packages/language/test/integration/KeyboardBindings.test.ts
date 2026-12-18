/** Prüft Zweitastenfolgen, Fokusgrenzen und reine Zeilenänderungen. */
import { expect, test, vi } from 'vitest';
import { createShortcutHandler, matchesKey, shortcutLabel } from '../../src/browser/keyboard-bindings.js';
import { validateEditorSettings } from '../../src/browser/editor-settings.js';
import { textareaEdit } from '../../src/browser/textarea-commands.js';
import type { EditorEditCommand } from '../../src/browser/editor-shortcuts.js';

test('unterscheidet Strg+# von Strg+Backslash und speichert das Zeichen als Kürzel', () => {
  const hash = { code: 'Backslash', key: '#', ctrlKey: true } as KeyboardEvent;
  expect(matchesKey(hash, { code: '#', primary: true })).toBe(true);
  expect(matchesKey(hash, { code: 'Backslash', primary: true })).toBe(false);
  expect(matchesKey({ ...hash, key: '\\' } as KeyboardEvent, { code: 'Backslash', primary: true })).toBe(true);
  expect(shortcutLabel({ code: '#', primary: true })).toBe('Strg/Cmd+#');
  expect(validateEditorSettings({ fontSize: 14, tabSize: 4, wordWrap: false,
    bindings: { Kommentieren: { code: '#', primary: true } } }).bindings.Kommentieren).toEqual({ code: '#', primary: true });
});

test('führt ein Präfix erst nach der zweiten Taste im unveränderten Kontext aus', () => {
  const run = vi.fn(); let focused = true;
  const commands = [{ shortcut: { code: 'KeyK', primary: true, then: { code: 'KeyC', primary: true } }, run, when: () => focused }];
  const handler = createShortcutHandler(() => commands);
  const press = (code: string, extra = {}) => {
    const event = Object.assign(new Event('keydown', { cancelable: true }), { code, key: code, ctrlKey: true,
      getModifierState: () => false, ...extra }) as unknown as KeyboardEvent;
    handler.keydown(event); return event.defaultPrevented;
  };
  expect(shortcutLabel(commands[0].shortcut)).toBe('Strg/Cmd+K Strg/Cmd+C');
  expect(press('KeyK')).toBe(true); expect(run).not.toHaveBeenCalled();
  expect(press('KeyC')).toBe(true); expect(run).toHaveBeenCalledOnce();
  press('KeyK'); focused = false; press('KeyC'); expect(run).toHaveBeenCalledOnce();
  focused = true; press('KeyK'); handler.reset(); expect(press('KeyC')).toBe(false);
  press('KeyK'); press('Escape', { ctrlKey: false }); expect(press('KeyC')).toBe(false);
  press('KeyK', { isComposing: true }); expect(press('KeyC')).toBe(false);
});

function edit(source: string, start: number, end: number, command: EditorEditCommand) {
  const result = textareaEdit(source, start, end, command);
  return result ? { value: source.slice(0, result.start) + result.text + source.slice(result.end), start: result.anchor, end: result.head }
    : { value: source, start, end };
}

test('fügt Zeilen ein, statt Strg+Enter zur Ausführung zu verwenden', () => {
  expect(edit('    print 1', 7, 7, 'lineBelow')).toEqual({ value: '    print 1\n    ', start: 16, end: 16 });
  expect(edit('print 1', 2, 2, 'lineAbove')).toEqual({ value: '\nprint 1', start: 0, end: 0 });
});

test('verschiebt oder kopiert ausgewählte Zeilen ohne die Folgezeile mitzunehmen', () => {
  expect(edit('a\nb\nc', 2, 4, 'moveLineUp')).toEqual({ value: 'b\na\nc', start: 0, end: 2 });
  expect(edit('a\nb\nc', 2, 3, 'moveLineDown').value).toBe('a\nc\nb');
  expect(edit('a\nb', 2, 3, 'copyLineDown').value).toBe('a\nb\nb');
  expect(edit('a\nb', 0, 0, 'copyLineUp').value).toBe('a\na\nb');
  expect(edit('a\nb', 0, 0, 'moveLineUp').value).toBe('a\nb');
});

test('löscht erste, letzte und einzige Zeilen sowie einen leeren Schluss', () => {
  expect(edit('a\nb', 0, 0, 'deleteLine').value).toBe('b');
  expect(edit('a\nb', 2, 2, 'deleteLine').value).toBe('a');
  expect(edit('a', 0, 0, 'deleteLine').value).toBe('');
  expect(edit('a\n', 2, 2, 'deleteLine').value).toBe('a');
});

test('rückt ganze Zeilen ein und aus und entfernt nachgestellte Leerzeichen', () => {
  expect(edit('a\nb\nc', 0, 4, 'indentLine').value).toBe('    a\n    b\nc');
  expect(edit('    a\n\tb', 0, 8, 'outdentLine').value).toBe('a\nb');
  expect(edit('a  \nb\t\n', 0, 0, 'trimWhitespace').value).toBe('a\nb\n');
});

test('fügt Kommentare idempotent hinzu und entfernt keine aktiven Annotationen', () => {
  expect(edit('// a\nb', 0, 6, 'addComment').value).toBe('// a\n// b');
  expect(edit('//@ requires true\n// a\nb', 0, 25, 'removeComment').value).toBe('//@ requires true\na\nb');
  expect(edit('a', 0, 1, 'blockComment').value).toBe('/*a*/');
  expect(edit('/*a*/', 0, 5, 'blockComment').value).toBe('a');
});

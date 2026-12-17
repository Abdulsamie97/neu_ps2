/** Prüft die Designauswahl unabhängig vom Browser- und Monaco-Lebenszyklus. */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { getEditorTheme, onEditorThemeChange, setEditorTheme, toggleEditorTheme } from '../../src/browser/editor-theme.js';

let dataset: Record<string, string>;
let storage: Map<string, string>;

beforeEach(() => {
  dataset = {}; storage = new Map();
  vi.stubGlobal('document', { documentElement: { dataset } });
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value)
  });
});
afterEach(() => vi.unstubAllGlobals());

test('startet hell und ignoriert ungültige gespeicherte Werte', () => {
  expect(getEditorTheme()).toBe('light');
  storage.set('pseudo2.editor.theme', 'falsch');
  expect(getEditorTheme()).toBe('light');
});

test('wechselt das Design, speichert es und stellt es nach einem Neustart wieder her', () => {
  toggleEditorTheme();
  expect(dataset.editorTheme).toBe('dark');
  expect(storage.get('pseudo2.editor.theme')).toBe('dark');
  delete dataset.editorTheme;
  expect(getEditorTheme()).toBe('dark');
  toggleEditorTheme();
  expect(getEditorTheme()).toBe('light');
});

test('benachrichtigt verbundene Editoren und entfernt abgemeldete Listener', () => {
  const listener = vi.fn();
  const dispose = onEditorThemeChange(listener);
  setEditorTheme('dark');
  expect(listener).toHaveBeenLastCalledWith('dark');
  dispose();
  setEditorTheme('light');
  expect(listener).toHaveBeenCalledOnce();
});

test('bleibt auch ohne Zugriff auf den Browserspeicher umschaltbar', () => {
  vi.stubGlobal('localStorage', {
    getItem: () => { throw new Error('gesperrt'); },
    setItem: () => { throw new Error('gesperrt'); }
  });
  expect(getEditorTheme()).toBe('light');
  toggleEditorTheme();
  expect(getEditorTheme()).toBe('dark');
  toggleEditorTheme();
  expect(getEditorTheme()).toBe('light');
});

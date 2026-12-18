/** Gespeicherte Editoroptionen mit defensiver Validierung. */
import type { KeyBinding } from './keyboard-bindings.js';
export interface EditorSettings { fontSize: number; tabSize: number; wordWrap: boolean; bindings: Record<string, KeyBinding | null> }
const key = 'pseudo2.editor.settings.v1';
const defaults = (): EditorSettings => ({ fontSize: 14, tabSize: 4, wordWrap: false, bindings: {} });
const listeners = new Set<(settings: EditorSettings) => void>();
let current: EditorSettings | undefined;

export function validateEditorSettings(value: unknown): EditorSettings {
  const data = value as Partial<EditorSettings> | undefined;
  if (!data || !Number.isInteger(data.fontSize) || data.fontSize! < 10 || data.fontSize! > 32
    || ![2, 4, 8].includes(data.tabSize!) || typeof data.wordWrap !== 'boolean'
    || !data.bindings || typeof data.bindings !== 'object' || Array.isArray(data.bindings)) throw new Error('Ungültige Editoreinstellungen.');
  for (const binding of Object.values(data.bindings)) {
    if (binding === null) continue;
    for (const stroke of [binding, ...binding.then ? [binding.then] : []]) {
      if (!stroke || typeof stroke.code !== 'string' || !/^(?:Key[A-Z]|Digit[0-9]|F(?:[1-9]|1[0-2])|Enter|Space|Tab|Slash|Backslash|#|BracketLeft|BracketRight|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|PageUp|PageDown|Home|End|Delete|Backspace|Minus|Equal|Comma|Period|Semicolon|Quote)$/.test(stroke.code)
        || [stroke.primary, stroke.alt, stroke.shift].some(flag => flag !== undefined && typeof flag !== 'boolean')) throw new Error('Ungültiges Tastenkürzel.');
    }
    if (!binding.primary && !binding.alt && !/^F\d+$/.test(binding.code)) throw new Error('Ein Tastenkürzel muss Strg/Cmd, Alt oder eine Funktionstaste verwenden.');
  }
  return { fontSize: data.fontSize!, tabSize: data.tabSize!, wordWrap: data.wordWrap, bindings: structuredClone(data.bindings) };
}

export function getEditorSettings(): EditorSettings {
  if (!current) {
    try { current = validateEditorSettings(JSON.parse(localStorage.getItem(key) ?? 'null')); }
    catch { current = defaults(); }
  }
  return structuredClone(current);
}
export function setEditorSettings(value: EditorSettings): void {
  current = validateEditorSettings(value);
  try { localStorage.setItem(key, JSON.stringify(current)); } catch { /* Einstellungen gelten auch ohne Browser-Speicher. */ }
  for (const listener of listeners) listener(getEditorSettings());
}
export function subscribeEditorSettings(listener: (settings: EditorSettings) => void): () => void {
  listeners.add(listener); listener(getEditorSettings()); return () => listeners.delete(listener);
}

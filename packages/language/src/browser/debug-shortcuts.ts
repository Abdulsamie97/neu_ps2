/**
 * @file debug-shortcuts.ts
 * @brief Gemeinsame Tastatursteuerung fuer die Browser-Debugger.
 * @author Abdul
 */

import { matchesKey, shortcutLabel, type KeyBinding } from './keyboard-bindings.js';

const shortcuts: readonly { shortcut: KeyBinding; label: string; buttons: readonly string[]; active?: boolean }[] = [
  { shortcut: { code: 'F5' }, label: 'Debugger starten / fortsetzen', buttons: ['debug-continue', 'debug-start'] },
  { shortcut: { code: 'F10' }, label: 'Schritt darüber', buttons: ['debug-over'], active: true },
  { shortcut: { code: 'F11' }, label: 'Schritt hinein', buttons: ['debug-step'], active: true },
  { shortcut: { code: 'F11', shift: true }, label: 'Schritt heraus', buttons: ['debug-out'], active: true },
  { shortcut: { code: 'F5', shift: true }, label: 'Debugger stoppen', buttons: ['debug-stop'] },
  { shortcut: { code: 'F5', primary: true, shift: true }, label: 'Debugger neu starten', buttons: ['debug-restart'] }
];

/** Die Hilfe liest direkt die auch fuer die Ausfuehrung verwendeten Debug-Belegungen. */
export const DEBUG_SHORTCUT_HELP = [...shortcuts.map(({ label, shortcut }) => ({ label, keys: shortcutLabel(shortcut) })),
  { label: 'Haltepunkt umschalten', keys: 'F9' }];

/**
 * @brief Verwendet dieselben Schaltflaechen und Freigaben wie bei einem Mausklick.
 * @param isSourceFocused Erkennt den Quelltexteditor, nicht dessen Suche oder andere Eingabefelder.
 * @param revealDebugger Zeigt den Debug-Bereich an, ohne den Tastaturfokus zu verschieben.
 */
export function installDebugShortcuts(isSourceFocused: () => boolean, revealDebugger: () => void, toggleBreakpoint?: () => void): void {
  const bindings = shortcuts.map(({ shortcut, active, buttons }) => ({
    shortcut, active,
    buttons: buttons.flatMap(id => {
      const button = document.querySelector<HTMLButtonElement>(`#${id}`);
      if (!button) return [];
      button.setAttribute('aria-keyshortcuts', [shortcut.primary && 'Control', shortcut.shift && 'Shift', shortcut.code].filter(Boolean).join('+'));
      const hint = shortcutLabel(shortcut);
      button.title = button.title ? `${button.title} (${hint})` : hint;
      return [button];
    })
  }));

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.getModifierState('AltGraph') || document.querySelector('dialog[open]')) return;
    if (event.target instanceof Element && event.target.closest('form, input, textarea, select, [contenteditable]')
        && !isSourceFocused()) return;

    if (toggleBreakpoint && isSourceFocused() && matchesKey(event, { code: 'F9' })) {
      event.preventDefault(); event.stopPropagation(); if (!event.repeat) toggleBreakpoint(); return;
    }
    const binding = bindings.find(binding => matchesKey(event, binding.shortcut));
    if (!binding) return;
    const button = binding.buttons.find(candidate => !candidate.disabled);
    const running = document.querySelector<HTMLButtonElement>('#debug-stop');
    if (binding.active && !button && (!running || running.disabled)) return;

    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    if (button) { revealDebugger(); button.click(); }
  }, { capture: true });
}

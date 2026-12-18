/** Gemeinsame Tastenfolgen für Menüs und Editoraktionen nach der Windows-Belegung von VS Code. */
export interface KeyStroke { code: string; primary?: boolean; alt?: boolean; shift?: boolean }
export interface KeyBinding extends KeyStroke { then?: KeyStroke }
export interface KeyboardCommand {
  shortcut: KeyBinding;
  run: () => void;
  enabled?: () => boolean;
  when?: () => boolean;
}

export function shortcutLabel(key: KeyBinding): string {
  const names: Record<string, string> = { Space: 'Leertaste', ArrowUp: 'Pfeil auf', ArrowDown: 'Pfeil ab',
    ArrowLeft: 'Pfeil links', ArrowRight: 'Pfeil rechts', Slash: '/', BracketLeft: '[', BracketRight: ']',
    Backslash: '\\', PageUp: 'Bild auf', PageDown: 'Bild ab' };
  const stroke = (value: KeyStroke) => [value.primary && 'Strg/Cmd', value.alt && 'Alt', value.shift && 'Umschalt',
    names[value.code] ?? value.code.replace(/^Key|^Digit/, '')].filter(Boolean).join('+');
  return key.then ? `${stroke(key)} ${stroke(key.then)}` : stroke(key);
}

export function matchesKey(event: KeyboardEvent, key: KeyStroke): boolean {
  // # teilt auf deutschen Tastaturen den physischen Tastencode mit Backslash.
  const code = event.key === '#' ? '#' : event.code || (event.key === '/' ? 'Slash' : event.key.length === 1 ? `Key${event.key.toUpperCase()}` : event.key);
  return code === key.code && !!(event.ctrlKey || event.metaKey) === !!key.primary
    && !!event.altKey === !!key.alt && !!event.shiftKey === !!key.shift;
}

/** Führt Zweitastenfolgen nur im gültigen Fokuskontext aus und verwirft abgebrochene Präfixe. */
export function createShortcutHandler(commands: () => readonly KeyboardCommand[]) {
  let pending: KeyboardCommand[] = [];
  let expires = 0;
  const reset = () => { pending = []; expires = 0; };
  const keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.getModifierState?.('AltGraph')) { reset(); return; }
    if (['Control', 'Meta', 'Alt', 'Shift'].includes(event.key)) return;
    if (Date.now() > expires) reset();
    const active = commands().filter(command => command.when?.() !== false);
    const next = pending.length ? pending.filter(command => active.some(candidate => candidate === command)
      && matchesKey(event, command.shortcut.then!)) : active.filter(command => matchesKey(event, command.shortcut));
    if (pending.length) {
      reset(); event.preventDefault(); event.stopPropagation();
      const command = next[0];
      if (command && !event.repeat && command.enabled?.() !== false) command.run();
      return;
    }
    if (!next.length) return;
    event.preventDefault(); event.stopPropagation();
    if (event.repeat) return;
    const single = next.find(command => !command.shortcut.then);
    if (single) { if (single.enabled?.() !== false) single.run(); }
    else { pending = next; expires = Date.now() + 2000; }
  };
  return { keydown, reset };
}

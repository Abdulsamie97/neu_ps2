/**
 * @file editor-menu.ts
 * @brief Tastaturbedienbare Menueleiste und modale Hilfefenster der Webeditoren.
 * @author Abdul
 */

/** Eine plattformunabhaengige App-Tastenkombination; primary steht fuer Strg/Cmd. */
import { createShortcutHandler, matchesKey, shortcutLabel, type KeyBinding, type KeyboardCommand } from './keyboard-bindings.js';
import { getEditorSettings, setEditorSettings, subscribeEditorSettings } from './editor-settings.js';
export type MenuShortcut = KeyBinding;
/** Ausfuehrbare Aktion; enabled wird bei jedem Oeffnen und Tastendruck neu ausgewertet. */
export interface EditorMenuCommand {
  id?: string;
  label: string;
  run: () => void | Promise<void>;
  enabled?: () => boolean;
  checked?: () => boolean;
  shortcut?: MenuShortcut;
  alternatives?: readonly MenuShortcut[];
  when?: () => boolean;
  hint?: string;
}
/** Ein Menue mit optionalen Trennlinien zwischen seinen Aktionen. */
export interface EditorMenu { label: string; commands: (EditorMenuCommand | null)[] }

/** Zeigt denselben Tastennamen in Menueeintraegen und der Hilfe an. */
export function menuShortcutLabel(shortcut: MenuShortcut): string {
  return shortcutLabel(shortcut);
}

/**
 * Haengt die Menueleiste neben dem Pseudo2-Symbol ein; bei Platzmangel steht die Aktionsleiste darunter. Dropdowns bleiben
 * innerhalb des Viewports und lassen sich mit Pfeiltasten, Enter und Escape bedienen.
 * Dialoge und globale Listener werden beim Stoppen des Editors vollstaendig entfernt.
 * @param shell Bestehende App-Huelle mit Toolbar und Arbeitsbereich.
 * @param menus Nur die im jeweiligen Editor verfuegbaren Aktionen.
 */
export function mountEditorMenuBar(shell: HTMLElement, menus: EditorMenu[]) {
  const bar = document.createElement('nav'); bar.className = 'editor-menubar';
  bar.role = 'menubar'; bar.setAttribute('aria-label', 'Hauptmen\u00fc');
  const buttons: HTMLButtonElement[] = [];
  const dialogs = new Set<HTMLDialogElement>();
  let popup: HTMLElement | undefined;
  let active = -1;
  let hoverActivated = -1;
  const titlebar = shell.querySelector('.editor-titlebar');
  if (titlebar) titlebar.append(bar);
  else shell.prepend(bar);
  shell.classList.add('has-editor-menubar');

  /** Schliesst das Dropdown; Escape gibt den Fokus an den Menuekopf zurueck. */
  function close(restoreFocus = false): void {
    popup?.remove(); popup = undefined;
    buttons[active]?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) buttons[active]?.focus();
    active = -1;
  }

  /** Baut einen fokussierten Dialog ohne HTML-Interpolation von Benutzertexten. */
  function dialog(title: string, build: (body: HTMLElement, close: () => void) => void, dismissLabel = 'Schlie\u00dfen'): void {
    close();
    const element = document.createElement('dialog'); element.className = 'project-dialog editor-info-dialog';
    const heading = document.createElement('h2'); heading.textContent = title;
    const body = document.createElement('section');
    const dismiss = document.createElement('button'); dismiss.textContent = dismissLabel; dismiss.type = 'button';
    dismiss.onclick = () => element.close();
    element.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.isComposing) { event.preventDefault(); element.close(); }
    });
    element.setAttribute('aria-label', title); element.append(heading, body, dismiss);
    build(body, () => element.close());
    const previous = document.activeElement;
    element.onclose = () => { dialogs.delete(element); element.remove(); if (previous instanceof HTMLElement && previous.isConnected) previous.focus(); };
    dialogs.add(element); document.body.append(element); element.showModal();
    (body.querySelector<HTMLElement>('input,select,textarea,button:not(.project-danger)') ?? dismiss).focus();
  }

  /** Fuehrt nur freigegebene Aktionen aus und meldet Browser-/Clipboardfehler im Dialog. */
  function execute(command: EditorMenuCommand): void {
    if (command.enabled?.() === false) return;
    close();
    void Promise.resolve().then(command.run).catch(error => dialog('Aktion nicht m\u00f6glich', body => {
      body.textContent = error instanceof Error ? error.message : String(error);
    }));
  }

  const commandId = (command: EditorMenuCommand) => command.id ?? command.label;
  const resolvedShortcut = (command: EditorMenuCommand) => {
    const overrides = getEditorSettings().bindings;
    return Object.hasOwn(overrides, commandId(command)) ? overrides[commandId(command)] ?? undefined : command.shortcut;
  };
  let bindings: KeyboardCommand[] = [];
  const keyboard = createShortcutHandler(() => bindings);
  const unsubscribeSettings = subscribeEditorSettings(settings => {
    keyboard.reset();
    bindings = menus.flatMap(menu => menu.commands.flatMap(command => {
      if (!command) return [];
      const shortcut = resolvedShortcut(command); if (!shortcut) return [];
      const shortcuts = Object.hasOwn(settings.bindings, commandId(command)) ? [shortcut] : [shortcut, ...command.alternatives ?? []];
      return shortcuts.map(shortcut => ({ shortcut, enabled: command.enabled, when: command.when, run: () => execute(command) }));
    }));
  });

  /** Oeffnet ein Menue und wertet deaktivierte Aktionen sowie Checkboxzustaende frisch aus. */
  function open(index: number, focusLast = false): void {
    close(); active = index;
    const menu = menus[index]; const button = buttons[index];
    button.setAttribute('aria-expanded', 'true');
    popup = document.createElement('div'); popup.className = 'project-menu editor-menu-popup';
    popup.role = 'menu'; popup.setAttribute('aria-label', menu.label);
    for (const command of menu.commands) {
      if (!command) { popup.append(document.createElement('hr')); continue; }
      const item = document.createElement('button'); item.type = 'button'; item.role = command.checked ? 'menuitemcheckbox' : 'menuitem';
      item.setAttribute('aria-label', command.label);
      item.disabled = command.enabled?.() === false;
      const check = document.createElement('span'); check.className = 'editor-menu-check';
      if (command.checked) { const checked = command.checked(); item.setAttribute('aria-checked', String(checked)); check.textContent = checked ? '\u2713' : ''; }
      const label = document.createElement('span'); label.textContent = command.label;
      const hint = document.createElement('span'); hint.className = 'editor-menu-hint';
      hint.setAttribute('aria-hidden', 'true');
      const shortcut = resolvedShortcut(command);
      hint.textContent = shortcut ? menuShortcutLabel(shortcut) : command.hint ?? '';
      item.append(check, label, hint); item.onclick = () => execute(command); popup.append(item);
    }
    document.body.append(popup);
    const rect = button.getBoundingClientRect();
    popup.style.left = `${Math.max(6, Math.min(rect.left, innerWidth - popup.offsetWidth - 6))}px`;
    popup.style.top = `${Math.max(6, Math.min(rect.bottom, innerHeight - popup.offsetHeight - 6))}px`;
    const items = [...popup.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    (focusLast ? items.at(-1) : items[0])?.focus();
  }

  menus.forEach((menu, index) => {
    const button = document.createElement('button'); button.type = 'button'; button.role = 'menuitem';
    button.textContent = menu.label; button.setAttribute('aria-haspopup', 'menu'); button.setAttribute('aria-expanded', 'false');
    button.tabIndex = index === 0 ? 0 : -1;
    button.onclick = () => {
      if (active === index && hoverActivated !== index) close(true); else open(index);
      hoverActivated = -1;
    };
    button.onpointerenter = () => {
      if (active !== -1 && active !== index) { open(index); hoverActivated = index; }
    };
    button.onfocus = () => buttons.forEach(candidate => { candidate.tabIndex = candidate === button ? 0 : -1; });
    buttons.push(button); bar.append(button);
  });

  /** Behandelt Menue-Navigation getrennt von Editor- und Debugger-Tastenkombinationen. */
  function keydown(event: KeyboardEvent): void {
    if (event.isComposing || document.querySelector('dialog[open]')) { keyboard.reset(); return; }
    const inBar = bar.contains(document.activeElement);
    if (popup || inBar) {
      const index = active !== -1 ? active : buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return; }
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault(); event.stopPropagation();
        const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
        if (popup) open(next); else buttons[next].focus();
        return;
      }
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault(); event.stopPropagation();
        if (!popup) { open(index, event.key === 'ArrowUp'); return; }
        const items = [...popup.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
        const selected = items.indexOf(document.activeElement as HTMLButtonElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
          : (selected + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next]?.focus(); return;
      }
      if (event.key === 'Tab') close();
    }
    keyboard.keydown(event);
    if (!event.defaultPrevented) {
      const overrides = getEditorSettings().bindings;
      const replaced = menus.flatMap(menu => menu.commands).some(command => command?.shortcut && command.when?.() !== false
        && Object.hasOwn(overrides, commandId(command)) && matchesKey(event, command.shortcut));
      if (replaced) { event.preventDefault(); event.stopPropagation(); }
    }
  }
  const dismiss = (event: PointerEvent) => { keyboard.reset(); if (popup && !popup.contains(event.target as Node) && !bar.contains(event.target as Node)) close(); };
  const dismissOnMove = () => { keyboard.reset(); close(); };
  document.addEventListener('keydown', keydown, true); document.addEventListener('pointerdown', dismiss, true);
  window.addEventListener('resize', dismissOnMove); window.addEventListener('blur', dismissOnMove);
  return {
    dialog,
    settings() {
      dialog('Einstellungen', body => {
        const settings = getEditorSettings();
        const row = (label: string, input: HTMLElement) => { const element = document.createElement('label'); element.className = 'editor-setting-row'; element.append(document.createTextNode(label), input); body.append(element); };
        const size = document.createElement('input'); size.type = 'number'; size.min = '10'; size.max = '32'; size.value = String(settings.fontSize); size.setAttribute('aria-label', 'Schriftgröße'); row('Schriftgröße', size);
        const indent = document.createElement('select'); indent.setAttribute('aria-label', 'Tabulatorbreite');
        for (const width of [2, 4, 8]) { const option = document.createElement('option'); option.value = option.textContent = String(width); indent.append(option); }
        indent.value = String(settings.tabSize); row('Tabulatorbreite', indent);
        const wrap = document.createElement('input'); wrap.type = 'checkbox'; wrap.checked = settings.wordWrap; wrap.setAttribute('aria-label', 'Zeilenumbruch'); row('Zeilenumbruch', wrap);
        const message = document.createElement('p'); message.setAttribute('role', 'status');
        const apply = document.createElement('button'); apply.type = 'button'; apply.textContent = 'Anzeige übernehmen';
        apply.onclick = () => { try { setEditorSettings({ ...getEditorSettings(), fontSize: Number(size.value), tabSize: Number(indent.value), wordWrap: wrap.checked }); message.textContent = 'Anzeige gespeichert.'; } catch (error) { message.textContent = String(error); } };
        body.append(apply, document.createElement('hr'));
        const heading = document.createElement('h3'); heading.textContent = 'Tastenkürzel'; body.append(heading);
        const commands = menus.flatMap(menu => menu.commands.filter((command): command is EditorMenuCommand => !!command).map(command => ({ menu: menu.label, command })));
        const choose = document.createElement('select'); choose.setAttribute('aria-label', 'Befehl für Tastenkürzel');
        commands.forEach(({ menu, command }, index) => { const option = document.createElement('option'); option.value = String(index); option.textContent = `${menu}: ${command.label}`; choose.append(option); }); row('Befehl', choose);
        const capture = document.createElement('input'); capture.readOnly = true; capture.setAttribute('aria-label', 'Tastenkürzel aufnehmen'); row('Tastenkürzel', capture);
        let candidate: KeyBinding | null = null, lastKey = 0;
        const showCurrent = () => { candidate = resolvedShortcut(commands[Number(choose.value)].command) ?? null; capture.value = candidate ? shortcutLabel(candidate) : 'Nicht belegt'; lastKey = 0; };
        choose.onchange = showCurrent; showCurrent();
        capture.onkeydown = event => {
          if (['Control', 'Alt', 'Meta', 'Shift'].includes(event.key)) return;
          if (event.key === 'Escape') return;
          event.preventDefault(); event.stopPropagation();
          if (event.key === 'Backspace' && !event.ctrlKey && !event.metaKey && !event.altKey) { candidate = null; capture.value = 'Nicht belegt'; return; }
          const stroke = { code: event.key === '#' ? '#' : event.code, primary: event.ctrlKey || event.metaKey, alt: event.altKey, shift: event.shiftKey };
          candidate = candidate && !candidate.then && Date.now() - lastKey < 2000 ? { ...candidate, then: stroke } : stroke;
          lastKey = Date.now(); capture.value = shortcutLabel(candidate);
        };
        const assign = document.createElement('button'); assign.type = 'button'; assign.textContent = 'Tastenkürzel übernehmen';
        assign.onclick = () => {
          const selected = commands[Number(choose.value)].command;
          const collision = candidate && commands.find(({ command }) => command !== selected && resolvedShortcut(command)
            && shortcutLabel(resolvedShortcut(command)!) === shortcutLabel(candidate!));
          if (collision) { message.textContent = `Dieses Tastenkürzel ist bereits für „${collision.command.label}“ belegt.`; return; }
          if (candidate && /^F(?:5|9|10|11)$/.test(candidate.code)) { message.textContent = 'Diese Funktionstaste ist für den Debugger reserviert.'; return; }
          try { const next = getEditorSettings(); next.bindings[commandId(selected)] = candidate; setEditorSettings(next); message.textContent = 'Tastenkürzel gespeichert.'; } catch (error) { message.textContent = String(error); }
        };
        const reset = document.createElement('button'); reset.type = 'button'; reset.textContent = 'Tastenkürzel zurücksetzen';
        reset.onclick = () => { const next = getEditorSettings(); delete next.bindings[commandId(commands[Number(choose.value)].command)]; setEditorSettings(next); showCurrent(); message.textContent = 'Standardbelegung wiederhergestellt.'; };
        body.append(assign, reset, message);
      });
    },
    /** Befehlsauswahl verwendet dieselben Freigaben wie Menü und Tastatur. */
    commandPalette() {
      dialog('Befehlspalette', body => {
        const input = document.createElement('input'); input.type = 'search'; input.setAttribute('aria-label', 'Befehl suchen');
        const list = document.createElement('div'); list.className = 'editor-command-list'; body.append(input, list);
        const render = () => {
          list.replaceChildren();
          for (const menu of menus) for (const command of menu.commands) {
            if (!command || command.enabled?.() === false || !`${menu.label} ${command.label}`.toLocaleLowerCase().includes(input.value.toLocaleLowerCase())) continue;
            const button = document.createElement('button'); button.type = 'button'; button.textContent = `${menu.label}: ${command.label}`;
            button.onclick = () => { body.closest('dialog')!.close(); execute(command); }; list.append(button);
          }
        };
        input.oninput = render;
        input.onkeydown = event => {
          if (event.key === 'Enter' || event.key === 'ArrowDown') { event.preventDefault();
            const first = list.querySelector<HTMLButtonElement>('button'); if (event.key === 'Enter') first?.click(); else first?.focus(); }
        };
        render();
      });
    },
    /** Gibt die aktuell konfigurierten App-Kuerzel fuer die dynamische Hilfe aus. */
    shortcuts: () => menus.flatMap(menu => menu.commands.flatMap(command => command && resolvedShortcut(command)
      ? [{ label: command.label, keys: menuShortcutLabel(resolvedShortcut(command)!) }] : [])),
    dispose() {
      unsubscribeSettings();
      close(); dialogs.forEach(dialog => dialog.remove()); bar.remove(); shell.classList.remove('has-editor-menubar');
      document.removeEventListener('keydown', keydown, true); document.removeEventListener('pointerdown', dismiss, true);
      window.removeEventListener('resize', dismissOnMove); window.removeEventListener('blur', dismissOnMove);
    }
  };
}

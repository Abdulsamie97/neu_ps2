/**
 * @file editor-menu.ts
 * @brief Tastaturbedienbare Menueleiste und modale Hilfefenster der Webeditoren.
 * @author Abdul
 */

/** Eine plattformunabhaengige App-Tastenkombination; primary steht fuer Strg/Cmd. */
export interface MenuShortcut { code: string; primary?: boolean; alt?: boolean; shift?: boolean }
/** Ausfuehrbare Aktion; enabled wird bei jedem Oeffnen und Tastendruck neu ausgewertet. */
export interface EditorMenuCommand {
  label: string;
  run: () => void | Promise<void>;
  enabled?: () => boolean;
  checked?: () => boolean;
  shortcut?: MenuShortcut;
  hint?: string;
}
/** Ein Menue mit optionalen Trennlinien zwischen seinen Aktionen. */
export interface EditorMenu { label: string; commands: (EditorMenuCommand | null)[] }

/** Zeigt denselben Tastennamen in Menueeintraegen und der Hilfe an. */
export function menuShortcutLabel(shortcut: MenuShortcut): string {
  return [shortcut.primary && 'Strg/Cmd', shortcut.alt && 'Alt', shortcut.shift && 'Umschalt',
    shortcut.code.replace(/^Key/, '').replace(/^Digit/, '')].filter(Boolean).join('+');
}

/**
 * Haengt die Menueleiste neben dem Pseudo2-Symbol ein, oberhalb der Aktionsleiste. Dropdowns bleiben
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
  if (titlebar) titlebar.insertBefore(bar, titlebar.querySelector('#language-version'));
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
      hint.textContent = command.shortcut ? menuShortcutLabel(command.shortcut) : command.hint ?? '';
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
    if (event.isComposing || document.querySelector('dialog[open]')) return;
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
    if (event.defaultPrevented || event.getModifierState('AltGraph')) return;
    const command = menus.flatMap(menu => menu.commands).find(command => {
      const shortcut = command?.shortcut;
      return shortcut && event.code === shortcut.code && (event.ctrlKey || event.metaKey) === !!shortcut.primary
        && event.altKey === !!shortcut.alt && event.shiftKey === !!shortcut.shift;
    });
    if (command) { event.preventDefault(); event.stopPropagation(); if (!event.repeat) execute(command); }
  }
  const dismiss = (event: PointerEvent) => { if (popup && !popup.contains(event.target as Node) && !bar.contains(event.target as Node)) close(); };
  const dismissOnMove = () => close();
  document.addEventListener('keydown', keydown, true); document.addEventListener('pointerdown', dismiss, true);
  window.addEventListener('resize', dismissOnMove); window.addEventListener('blur', dismissOnMove);
  return {
    dialog,
    /** Gibt die aktuell konfigurierten App-Kuerzel fuer die dynamische Hilfe aus. */
    shortcuts: () => menus.flatMap(menu => menu.commands.flatMap(command => command?.shortcut
      ? [{ label: command.label, keys: menuShortcutLabel(command.shortcut) }] : [])),
    dispose() {
      close(); dialogs.forEach(dialog => dialog.remove()); bar.remove(); shell.classList.remove('has-editor-menubar');
      document.removeEventListener('keydown', keydown, true); document.removeEventListener('pointerdown', dismiss, true);
      window.removeEventListener('resize', dismissOnMove); window.removeEventListener('blur', dismissOnMove);
    }
  };
}

/**
 * @file workspace-view.ts
 * @brief Gemeinsamer Dateibaum und Dateireiter fuer Monaco und den Offline-Editor.
 * @author Abdul
 */
import { parseWorkspace, Pseudo2Workspace, WORKSPACE_LIMITS } from '../workspace/pseudo2-workspace.js';
import { createPaneSeparator } from './pane-layout.js';
import { WORKSPACE_VIEW_STYLE } from './workspace-view-style.js';
import { mountEditorMenuBar, type EditorMenuCommand } from './editor-menu.js';
import { BROWSER_WORKSPACE_SHORTCUTS, EDITOR_EDIT_BINDINGS, EDITOR_SHORTCUT_HELP, RUN_EDITOR_SHORTCUT, WORKSPACE_SHORTCUTS, type EditorEditCommand } from './editor-shortcuts.js';
import { DEBUG_SHORTCUT_HELP } from './debug-shortcuts.js';
import { PSEUDO2_VERSION } from '../version.js';
import { getEditorTheme, setEditorTheme } from './editor-theme.js';
import { searchWorkspace, replaceWorkspaceMatches, type SearchMatch } from './workspace-search.js';
import { inspectWorkspaceSymbol } from './workspace-symbols.js';

/** Editoradapter; Dateibaum und Menues enthalten keine Monaco-/Textarea-Sonderlogik. */
export interface WorkspaceViewOptions {
  editorName: string;
  edit: (command: EditorEditCommand) => void | Promise<void>;
  lineCount: () => number;
  goToLine: (line: number) => void;
  onEditorVisibilityChange: (visible: boolean) => void;
  isEditorFocused: () => boolean;
  focusEditor: () => void;
  selection?: () => { from: number; to: number };
  selectRange?: (from: number, to: number) => void;
  split?: () => void;
  fold?: (command: 'fold' | 'unfold' | 'foldAll' | 'unfoldAll') => void;
}

/** Vorhandene VS-Code-Codicons; die Offline-Version bettet denselben Font ein. */
const ICONS = { files: 0xeaf0, file: 0xea7b, newFile: 0xea7f, newFolder: 0xea80,
  folder: 0xea83, more: 0xea7c, chevron: 0xeab6, collapse: 0xeac5, close: 0xea76,
  open: 0xeaf7, save: 0xeb4b, play: 0xeb2c, sidebar: 0xebf3, edit: 0xea73, trash: 0xea81 } as const;
type IconName = keyof typeof ICONS;

/** Erzeugt ein dekoratives Icon; der zugehoerige Button traegt den zugaenglichen Namen. */
function icon(name: IconName, extraClass = ''): HTMLElement {
  const element = document.createElement('span');
  element.className = `project-icon ${extraClass}`;
  element.setAttribute('aria-hidden', 'true');
  element.textContent = String.fromCodePoint(ICONS[name]);
  return element;
}

/** Liest optionale UI-Praeferenzen auch bei gesperrtem Browser-Speicher sicher. */
function preference(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

/**
 * Baut den Explorer neben vorhandenen Editorinhalt, ohne dessen IDs zu veraendern.
 * Dateiimporte werden nur gelesen. Der Workspace-Export ist ein portables JSON,
 * nicht ein stillschweigendes Schreibrecht fuer das lokale Dateisystem.
 * @returns Dispose-Funktion fuer erneutes Starten eines Monaco-Editors.
 */
export function mountWorkspaceView(host: HTMLElement, workspace: Pseudo2Workspace, options: WorkspaceViewOptions): () => void {
  if (!document.querySelector('#pseudo2-project-style')) {
    const style = document.createElement('style');
    style.id = 'pseudo2-project-style'; style.textContent = WORKSPACE_VIEW_STYLE; document.head.append(style);
  }
  const storageKey = `pseudo2.explorer.${location.pathname}`;
  const initialWidth = Number(preference(`${storageKey}.width`));
  let width = Number.isFinite(initialWidth) && initialWidth >= 140 ? initialWidth : 220;
  let visible = preference(`${storageKey}.visible`) !== 'false';
  let rootOpen = true;
  let selectedFolder = '';
  let disposed = false;
  let importRequest = 0;
  let menu: HTMLElement | undefined;
  let menuReturnFocus: HTMLElement | undefined;
  let draggedFile: string | undefined;
  let dropTarget: HTMLElement | undefined;
  const dialogs = new Set<HTMLDialogElement>();
  const inputs: HTMLInputElement[] = [];
  const openFiles = new Set(workspace.activeFile ? [workspace.activeFile] : []);
  const closedFiles: string[] = [];
  try {
    const saved: unknown = JSON.parse(preference(`${storageKey}.tabs`) ?? 'null');
    if (Array.isArray(saved)) {
      openFiles.clear();
      saved.forEach(path => { if (typeof path === 'string' && Object.hasOwn(workspace.files, path)) openFiles.add(path); });
      if (openFiles.size && !openFiles.has(workspace.activeFile)) openFiles.add(workspace.activeFile);
    }
  } catch { /* Ungueltige alte UI-Praeferenzen veraendern keine Quelldateien. */ }
  let editorVisible: boolean | undefined;
  const collapsed = new Set<string>();
  const content = document.createElement('div'); content.className = 'project-editor-content';
  content.append(...host.childNodes);
  const activity = document.createElement('nav'); activity.className = 'project-activity'; activity.setAttribute('aria-label', 'Ansichten');
  const explorer = document.createElement('aside'); explorer.className = 'project-explorer'; explorer.setAttribute('aria-label', 'Datei-Explorer');
  const heading = document.createElement('div'); heading.className = 'project-explorer-header';
  const title = document.createElement('h2'); title.textContent = 'Explorer';
  const headerActions = document.createElement('div'); headerActions.className = 'project-header-actions';
  heading.append(title, headerActions);
  const root = document.createElement('div'); root.className = 'project-root-row';
  const rootToggle = document.createElement('button'); rootToggle.type = 'button'; rootToggle.className = 'project-root-toggle';
  const rootChevron = icon('chevron');
  const rootName = document.createElement('span'); rootName.textContent = 'PSEUDO2';
  rootToggle.append(rootChevron, rootName); rootToggle.setAttribute('aria-label', 'Workspace auf- oder zuklappen');
  rootToggle.dataset.folderPath = '';
  const actions = document.createElement('div'); actions.className = 'project-actions';
  root.append(rootToggle, actions);
  const tree = document.createElement('ul'); tree.className = 'project-tree'; tree.setAttribute('aria-label', 'Projektdateien');
  const status = document.createElement('div'); status.className = 'project-status'; status.setAttribute('role', 'status');
  const tabs = document.createElement('div'); tabs.className = 'project-tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Ge\u00f6ffnete Dateien');
  const empty = document.createElement('div'); empty.className = 'project-empty'; empty.hidden = true;
  const emptyTitle = document.createElement('p'); emptyTitle.textContent = 'Keine Datei ge\u00f6ffnet';
  const emptyNew = document.createElement('button'); emptyNew.textContent = 'Neue Datei'; emptyNew.onclick = () => create(false);
  const emptyOpen = document.createElement('button'); emptyOpen.textContent = 'Dateien \u00f6ffnen'; emptyOpen.onclick = () => fileInput.click();
  empty.append(emptyTitle, emptyNew, emptyOpen); content.append(empty);
  content.prepend(tabs); explorer.append(heading, root, tree, status);
  host.classList.add('project-editor-shell'); host.append(activity, explorer, content);
  const report = (error: unknown) => { status.textContent = error instanceof Error ? error.message : String(error); };
  const savePreference = (name: string, value: string) => { try { localStorage.setItem(`${storageKey}.${name}`, value); } catch { /* Optional. */ } };

  /** Erzeugt kleine Symbolaktionen mit Tooltip und zugaenglichem Namen. */
  function action(parent: HTMLElement, name: IconName, label: string, callback: () => void): HTMLButtonElement {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'project-icon-button';
    button.title = label; button.setAttribute('aria-label', label); button.append(icon(name)); button.onclick = callback; parent.append(button);
    return button;
  }

  /** Begrenzt die Sidebar so, dass auch bei schmalem Viewport ein Editor sichtbar bleibt. */
  function applyWidth(): void {
    const maximum = Math.max(100, host.clientWidth - activity.offsetWidth - 135);
    explorer.style.width = `${Math.min(width, maximum)}px`;
    splitter.refresh();
  }
  function setVisible(next: boolean): void {
    visible = next;
    explorer.hidden = !visible; splitter.element.hidden = !visible;
    toggle.setAttribute('aria-expanded', String(visible));
    savePreference('visible', String(visible));
    applyWidth();
  }
  const toggle = action(activity, 'files', 'Explorer ein-/ausblenden', () => setVisible(!visible));
  const splitter = createPaneSeparator({
    label: 'Breite des Datei-Explorers', orientation: () => 'vertical',
    value: () => explorer.getBoundingClientRect().width,
    bounds: () => {
      const maximum = Math.max(100, host.clientWidth - activity.offsetWidth - 135);
      return [Math.min(140, maximum), maximum];
    },
    change(value) { width = value; applyWidth(); },
    commit: () => savePreference('width', String(width)),
    reset() { width = 220; applyWidth(); }
  });
  splitter.element.dataset.explorerSplitter = '';
  explorer.after(splitter.element);
  setVisible(visible);
  const observer = new ResizeObserver(applyWidth); observer.observe(host);

  /** Entfernt ein Menue und gibt bei Escape den Fokus an seinen Ausloeser zurueck. */
  function closeMenu(restoreFocus = false): void {
    menu?.remove(); menu = undefined;
    if (restoreFocus && menuReturnFocus?.isConnected) menuReturnFocus.focus();
  }

  /** Oeffnet auch einen zuvor geschlossenen Reiter derselben noch aktiven Datei. */
  function openFile(path: string): void { openFiles.add(path); workspace.open(path); render(); }

  /** Schliesst nur die Ansicht, niemals die Quelldatei oder ihre ungespeicherten Aenderungen. */
  function closeFile(path: string): void {
    const before = [...openFiles]; const index = before.indexOf(path);
    if (openFiles.delete(path)) closedFiles.push(path);
    if (path === workspace.activeFile && openFiles.size) workspace.open(before[index + 1] ?? before[index - 1]);
    render();
    tabs.querySelector<HTMLButtonElement>('[aria-selected=true]')?.focus();
  }

  /** Schliesst alle Reiter oder behaelt nur den angegebenen, ohne Dateien zu loeschen. */
  function closeFiles(keep?: string): void {
    closedFiles.push(...[...openFiles].filter(path => path !== keep));
    openFiles.clear();
    if (keep) { openFiles.add(keep); workspace.open(keep); }
    render();
  }

  /** Laesst einen neuen relativen Pfad eingeben und zeigt Fehler im Dialog statt im Browser-Prompt. */
  function create(folder: boolean, parent = selectedFolder): void {
    closeMenu();
    const dialog = document.createElement('dialog'); dialog.className = 'project-dialog';
    const form = document.createElement('form');
    const label = document.createElement('label'); label.textContent = folder ? 'Neuer Ordner' : 'Neue Datei';
    const input = document.createElement('input'); input.required = true; input.placeholder = folder ? 'Ordnername' : 'datei.pseudo2'; label.append(input);
    const target = document.createElement('span'); target.className = 'project-target'; target.textContent = `In: ${parent || 'Workspace'}`;
    const error = document.createElement('p'); error.setAttribute('role', 'alert');
    const buttons = document.createElement('div');
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Abbrechen'; cancel.onclick = () => dialog.close();
    const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = 'Erstellen'; buttons.append(cancel, submit);
    form.append(label, target, error, buttons); dialog.append(form); document.body.append(dialog); dialogs.add(dialog);
    form.onsubmit = event => {
      event.preventDefault();
      if (disposed) return;
      const name = input.value.trim();
      const path = [parent, !folder && !name.endsWith('.pseudo2') ? `${name}.pseudo2` : name].filter(Boolean).join('/');
      try {
        if (parent) collapsed.delete(parent);
        rootOpen = true; workspace.create(path, folder);
        if (folder) { selectedFolder = path; render(); }
        dialog.close();
      } catch (cause) { error.textContent = cause instanceof Error ? cause.message : String(cause); }
    };
    dialog.onclose = () => { dialogs.delete(dialog); dialog.remove(); };
    dialog.showModal(); input.focus();
  }

  /** Bietet alle vorhandenen Ordner auch ohne Drag-and-drop als Verschiebeziel an. */
  function moveFileDialog(path: string): void {
    closeMenu();
    menus.dialog('Datei verschieben', (body, close) => {
      const form = document.createElement('form');
      const label = document.createElement('label'); label.textContent = 'Zielordner';
      const select = document.createElement('select'); select.setAttribute('aria-label', 'Zielordner');
      for (const folder of ['', ...workspace.folders]) {
        const option = document.createElement('option'); option.value = folder;
        option.textContent = folder || 'Workspace (Hauptordner)'; select.append(option);
      }
      select.value = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
      label.append(select);
      const source = document.createElement('span'); source.className = 'project-target'; source.textContent = path;
      const error = document.createElement('p'); error.setAttribute('role', 'alert');
      const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = 'Verschieben';
      form.append(source, label, error, submit); body.append(form);
      form.onsubmit = event => {
        event.preventDefault(); if (disposed) return;
        try { workspace.moveFile(path, select.value); status.textContent = ''; close(); }
        catch (cause) { error.textContent = cause instanceof Error ? cause.message : String(cause); }
      };
    });
  }

  /** Fragt einen neuen Dateinamen ab; Ordnerwechsel und Ueberschreiben bleiben ausgeschlossen. */
  function renameFileDialog(path: string): void {
    closeMenu();
    const snapshot = workspace.compile();
    menus.dialog('Datei umbenennen', (body, close) => {
      const form = document.createElement('form');
      const label = document.createElement('label'); label.textContent = 'Neuer Dateiname';
      const input = document.createElement('input'); input.required = true; input.value = path.split('/').pop()!;
      label.append(input);
      const error = document.createElement('p'); error.setAttribute('role', 'alert');
      const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = 'Umbenennen';
      form.append(label, error, submit); body.append(form);
      form.onsubmit = event => {
        event.preventDefault(); if (disposed) return;
        try {
          if (snapshot !== workspace.compile()) throw new Error('Der Workspace wurde inzwischen ge\u00e4ndert. Bitte den Dialog erneut \u00f6ffnen.');
          const name = input.value.trim();
          if (!name) throw new Error('Bitte einen Dateinamen eingeben.');
          workspace.renameFile(path, name.endsWith('.pseudo2') ? name : `${name}.pseudo2`);
          status.textContent = ''; close();
        } catch (cause) { error.textContent = cause instanceof Error ? cause.message : String(cause); }
      };
    }, 'Abbrechen');
  }

  /** Loescht erst nach expliziter Bestaetigung; der Nachbarreiter bleibt nach Moeglichkeit aktiv. */
  function deleteFileDialog(path: string): void {
    closeMenu();
    const snapshot = workspace.compile();
    menus.dialog('Datei l\u00f6schen', (body, close) => {
      const message = document.createElement('p');
      message.textContent = `Datei ${path} aus dem Workspace l\u00f6schen? Ihr Inhalt wird entfernt. Lokale Originaldateien bleiben unver\u00e4ndert.`;
      const form = document.createElement('form');
      const error = document.createElement('p'); error.setAttribute('role', 'alert');
      const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = 'L\u00f6schen'; submit.className = 'project-danger';
      form.append(error, submit); body.append(message, form);
      form.onsubmit = event => {
        event.preventDefault(); if (disposed) return;
        try {
          if (snapshot !== workspace.compile()) throw new Error('Der Workspace wurde inzwischen ge\u00e4ndert. Bitte den Dialog erneut \u00f6ffnen.');
          const paths = [...openFiles], index = paths.indexOf(path);
          const next = path === workspace.activeFile && index !== -1 ? paths[index + 1] ?? paths[index - 1] : undefined;
          workspace.deleteFile(path, next); status.textContent = ''; close();
        } catch (cause) { error.textContent = cause instanceof Error ? cause.message : String(cause); }
      };
    }, 'Abbrechen');
  }

  /** Entfernt die Zielmarkierung auch nach abgebrochenen oder ungueltigen Ziehvorgaengen. */
  function clearDropTarget(): void { dropTarget?.classList.remove('project-drop-target'); dropTarget = undefined; }

  /** Akzeptiert ausschliesslich Dateien, deren Ziehen in diesem Explorer begonnen hat. */
  function dragDestination(event: DragEvent): HTMLElement | undefined {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-folder-path]') : null;
    if (!draggedFile || !event.dataTransfer?.types.includes('application/x-pseudo2-file') || !target || !explorer.contains(target)) return;
    const parent = draggedFile.includes('/') ? draggedFile.slice(0, draggedFile.lastIndexOf('/')) : '';
    return target.dataset.folderPath !== parent ? target : undefined;
  }
  explorer.addEventListener('dragover', event => {
    const target = dragDestination(event);
    clearDropTarget();
    if (!target) return;
    event.preventDefault(); event.dataTransfer!.dropEffect = 'move';
    dropTarget = target; target.classList.add('project-drop-target');
  });
  explorer.addEventListener('dragleave', event => {
    if (dropTarget && !(event.relatedTarget instanceof Node && dropTarget.contains(event.relatedTarget))) clearDropTarget();
  });
  explorer.addEventListener('drop', event => {
    const target = dragDestination(event), path = draggedFile;
    clearDropTarget(); draggedFile = undefined;
    if (!target || !path) return;
    event.preventDefault();
    try { workspace.moveFile(path, target.dataset.folderPath!); status.textContent = ''; }
    catch (cause) { report(cause); }
  });

  /** Datei-Inputs funktionieren auch beim direkten Oeffnen der Offline-HTML-Datei. */
  function picker(directory: boolean, project = false): HTMLInputElement {
    const input = document.createElement('input'); input.type = 'file'; input.hidden = true;
    input.dataset.workspacePicker = project ? 'project' : directory ? 'directory' : 'files';
    input.multiple = !project; input.accept = project ? '.json,.pseudo2-workspace' : '.pseudo2';
    if (directory) input.setAttribute('webkitdirectory', '');
    input.onchange = async () => {
      const request = ++importRequest;
      try {
        const selected = [...input.files ?? []].filter(file => project || file.name.endsWith('.pseudo2'));
        if (!selected.length) throw new Error('Keine Pseudo2-Dateien ausgew\u00e4hlt.');
        if (project) {
          // JSON-Escapes vergroessern Quelldaten bis zum Sechsfachen; Pfade kommen hinzu.
          // Die eigentlichen Datei- und Projektgrenzen prueft parseWorkspace nach dem Lesen.
          if (selected[0].size > WORKSPACE_LIMITS.totalBytes * 8) throw new Error('Workspace-JSON-Datei zu gro\u00df.');
          const value: unknown = JSON.parse(await selected[0].text());
          if (disposed || request !== importRequest) return;
          const next = parseWorkspace(value);
          if (!window.confirm('Aktuellen Workspace ersetzen? Ungespeicherte \u00c4nderungen vorher als Workspace speichern.')) return;
          workspace.replace(next);
          if (next.activeFile) openFile(next.activeFile);
        } else {
          if (selected.length > WORKSPACE_LIMITS.files || selected.some(file => file.size > WORKSPACE_LIMITS.fileBytes)
            || selected.reduce((sum, file) => sum + file.size, 0) > WORKSPACE_LIMITS.totalBytes) throw new Error('Import zu gro\u00df (max. 200 Dateien, 2 MB je Datei, 10 MB insgesamt).');
          const imported: Record<string, string> = Object.create(null);
          for (const file of selected) {
            const path = directory ? file.webkitRelativePath.split('/').slice(1).join('/') : file.name;
            if (Object.hasOwn(imported, path)) throw new Error(`Doppelter Dateiname: ${path}`);
            imported[path] = await file.text();
          }
          if (disposed || request !== importRequest) return;
          if (directory) {
            const entryFile = Object.hasOwn(imported, 'main.pseudo2') ? 'main.pseudo2' : Object.keys(imported).sort()[0];
            const next = parseWorkspace({ format: 'pseudo2-workspace', version: 1, files: imported, folders: [], activeFile: entryFile, entryFile });
            if (!window.confirm('Aktuellen Workspace durch den ausgew\u00e4hlten Ordner ersetzen? Ungespeicherte \u00c4nderungen vorher als Workspace speichern.')) return;
            workspace.replace(next);
            openFile(next.activeFile);
          } else workspace.importFiles(imported);
        }
        status.textContent = '';
      } catch (error) { if (!disposed && request === importRequest) report(error); }
      finally { input.value = ''; }
    };
    host.append(input); inputs.push(input); return input;
  }
  const fileInput = picker(false), directoryInput = picker(true), projectInput = picker(false, true);

  /** Speichert weiterhin ein portables Projekt, nicht nur den aktiven Reiter. */
  function saveWorkspace(): void {
    const url = URL.createObjectURL(new Blob([JSON.stringify(workspace.snapshot(), null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'project.pseudo2-workspace.json'; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** Oeffnet ein kontextbezogenes Menue am Pointer oder unter dem fokussierten Eintrag. */
  function openMenu(x: number, y: number, folder: string, path?: string, tab = false): void {
    closeMenu();
    menuReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
    selectedFolder = folder;
    const popup = document.createElement('div'); popup.className = 'project-menu'; popup.setAttribute('role', 'menu');
    popup.setAttribute('aria-label', path ? `Aktionen f\u00fcr ${path}` : 'Workspace-Aktionen');
    const command = (label: string, name: IconName, callback: () => void) => {
      const button = document.createElement('button'); button.type = 'button'; button.setAttribute('role', 'menuitem');
      button.append(icon(name), document.createTextNode(label)); button.onclick = () => { closeMenu(); callback(); }; popup.append(button);
    };
    const separator = () => popup.append(document.createElement('hr'));
    const fileActions = (file: string) => {
      command('Verschieben', 'folder', () => moveFileDialog(file));
      command('Umbenennen', 'edit', () => renameFileDialog(file));
      command('L\u00f6schen', 'trash', () => deleteFileDialog(file));
    };
    if (tab && path) {
      command('Editor schlie\u00dfen', 'close', () => closeFile(path));
      command('Andere Editoren schlie\u00dfen', 'close', () => closeFiles(path));
      command('Alle Editoren schlie\u00dfen', 'close', () => closeFiles());
      separator(); fileActions(path);
    } else {
    command('Neue Datei', 'newFile', () => create(false, folder));
    command('Neuer Ordner', 'newFolder', () => create(true, folder));
    if (path && Object.hasOwn(workspace.files, path)) {
      separator();
      command('Datei \u00f6ffnen', 'file', () => openFile(path));
      if (openFiles.has(path)) command('Editor schlie\u00dfen', 'close', () => closeFile(path));
      fileActions(path);
    }
    separator();
    command('Dateien \u00f6ffnen', 'file', () => fileInput.click());
    command('Ordner \u00f6ffnen', 'open', () => directoryInput.click());
    command('Workspace \u00f6ffnen', 'folder', () => projectInput.click());
    command('Workspace speichern', 'save', saveWorkspace);
    separator();
    command('Alle Ordner zuklappen', 'collapse', () => { workspace.folders.forEach(path => collapsed.add(path)); render(); });
    command('Explorer ausblenden', 'sidebar', () => setVisible(false));
    }
    document.body.append(popup); menu = popup;
    popup.style.left = `${Math.max(6, Math.min(x, window.innerWidth - popup.offsetWidth - 6))}px`;
    popup.style.top = `${Math.max(6, Math.min(y, window.innerHeight - popup.offsetHeight - 6))}px`;
    popup.querySelector<HTMLButtonElement>('button')?.focus();
  }

  const more = action(headerActions, 'more', 'Weitere Explorer-Aktionen', () => {
    const rect = more.getBoundingClientRect(); openMenu(rect.right, rect.bottom, selectedFolder);
  });
  more.setAttribute('aria-haspopup', 'menu');
  action(headerActions, 'close', 'Explorer schlie\u00dfen', () => setVisible(false));
  action(actions, 'newFile', 'Neue Datei', () => create(false));
  action(actions, 'newFolder', 'Neuer Ordner', () => create(true));
  action(actions, 'collapse', 'Alle Ordner zuklappen', () => { workspace.folders.forEach(path => collapsed.add(path)); render(); });
  rootToggle.onclick = () => { rootOpen = !rootOpen; selectedFolder = ''; renderRoot(); };

  /** Verbindet Menueeintraege mit vorhandenen Buttons statt einer zweiten Ausfuehrungslogik. */
  function buttonCommands(entries: [string, string][]): EditorMenuCommand[] {
    return entries.flatMap(([id, label]) => {
      const button = document.getElementById(id) as HTMLButtonElement | null;
      return button ? [{ label, run: () => button.click(), enabled: () => !!editorVisible && !button.disabled,
        hint: id === 'run-button' || id === 'button-execute' ? RUN_EDITOR_SHORTCUT.hint : undefined }] : [];
    });
  }
  const edit = (label: string, command: EditorEditCommand, hint?: string): EditorMenuCommand => ({
    label, hint, enabled: () => !!editorVisible, run: () => options.edit(command)
  });
  const switchEditor = (offset: number) => {
    const paths = [...openFiles], index = paths.indexOf(workspace.activeFile);
    if (paths.length) { openFile(paths[(index + offset + paths.length) % paths.length]); options.focusEditor(); }
  };
  const reopen = () => {
    let path: string | undefined;
    while ((path = closedFiles.pop())) if (Object.hasOwn(workspace.files, path)) { openFile(path); options.focusEditor(); break; }
  };
  const quickOpen = () => menus.dialog('Datei öffnen', (body, close) => {
    const input = document.createElement('input'); input.type = 'search'; input.setAttribute('aria-label', 'Datei suchen');
    const list = document.createElement('div'); list.className = 'editor-command-list'; body.append(input, list);
    const render = () => {
      list.replaceChildren();
      for (const path of Object.keys(workspace.files).sort().filter(path => path.toLocaleLowerCase().includes(input.value.toLocaleLowerCase()))) {
        const button = document.createElement('button'); button.textContent = path; button.type = 'button';
        button.onclick = () => { close(); openFile(path); options.focusEditor(); }; list.append(button);
      }
    };
    input.oninput = render; input.onkeydown = event => {
      if (event.key === 'Enter' || event.key === 'ArrowDown') { event.preventDefault();
        const first = list.querySelector<HTMLButtonElement>('button'); if (event.key === 'Enter') first?.click(); else first?.focus(); }
    };
    render();
  });
  const reveal = (location: { path: string; from: number; to: number }) => {
    openFile(location.path); options.selectRange?.(location.from, location.to); options.focusEditor();
  };
  const workspaceSearch = () => menus.dialog('Im Workspace suchen', (body, close) => {
    const query = document.createElement('input'); query.type = 'search'; query.setAttribute('aria-label', 'Im Workspace suchen');
    const replacement = document.createElement('input'); replacement.setAttribute('aria-label', 'Im Workspace ersetzen durch');
    const flags = new Map<string, HTMLInputElement>(); body.append(query, replacement);
    for (const [name, text] of [['caseSensitive', 'Groß-/Kleinschreibung'], ['wholeWord', 'Ganze Wörter'], ['regexp', 'Regulärer Ausdruck']]) {
      const label = document.createElement('label'); label.className = 'editor-search-option';
      const input = document.createElement('input'); input.type = 'checkbox'; input.setAttribute('aria-label', text); label.append(input, document.createTextNode(text)); body.append(label); flags.set(name, input);
    }
    const info = document.createElement('p'); info.setAttribute('role', 'status');
    const replace = document.createElement('button'); replace.type = 'button'; replace.textContent = 'Alle Workspace-Treffer ersetzen';
    const list = document.createElement('div'); list.className = 'editor-command-list workspace-search-results'; body.append(info, replace, list);
    let matches: SearchMatch[] = [], expected = { ...workspace.files };
    const search = () => {
      list.replaceChildren(); matches = []; expected = { ...workspace.files };
      try {
        matches = searchWorkspace(expected, { text: query.value, caseSensitive: flags.get('caseSensitive')!.checked, wholeWord: flags.get('wholeWord')!.checked, regexp: flags.get('regexp')!.checked }, replacement.value);
        info.textContent = `${matches.length} Treffer in ${new Set(matches.map(match => match.path)).size} Dateien`;
        for (const match of matches) {
          const button = document.createElement('button'); button.type = 'button'; button.textContent = `${match.path}:${match.line}:${match.column}  ${match.preview}`;
          button.onclick = () => { close(); reveal(match); }; list.append(button);
        }
      } catch (error) { info.textContent = error instanceof Error ? error.message : String(error); }
      replace.disabled = !matches.length;
    };
    body.addEventListener('input', search);
    replace.onclick = () => {
      if (!confirm(`${matches.length} Treffer in ${new Set(matches.map(match => match.path)).size} Dateien ersetzen?`)) return;
      try { workspace.replace(replaceWorkspaceMatches(workspace.snapshot(), expected, matches)); search(); }
      catch (error) { info.textContent = error instanceof Error ? error.message : String(error); }
    };
    search();
  });
  const symbolAction = async (action: 'definition' | 'references' | 'rename') => {
    const snapshot = workspace.snapshot(), selected = options.selection!();
    const symbol = await inspectWorkspaceSymbol(snapshot, selected.from);
    if (JSON.stringify(workspace.files) !== JSON.stringify(snapshot.files)) throw new Error('Der Quelltext wurde inzwischen geändert. Bitte erneut versuchen.');
    if (action === 'definition') { reveal(symbol.definition); return; }
    if (action === 'references') {
      menus.dialog(`Referenzen: ${symbol.definition.name}`, (body, close) => {
        const list = document.createElement('div'); list.className = 'editor-command-list'; body.append(list);
        for (const reference of symbol.references) {
          const button = document.createElement('button'); button.type = 'button'; button.textContent = `${reference.path}:${reference.line}:${reference.column}`;
          button.onclick = () => { close(); reveal(reference); }; list.append(button);
        }
      }); return;
    }
    menus.dialog(`Symbol umbenennen: ${symbol.definition.name}`, (body, close) => {
      const input = document.createElement('input'); input.value = symbol.definition.name; input.setAttribute('aria-label', 'Neuer Symbolname');
      const apply = document.createElement('button'); apply.type = 'button'; apply.textContent = 'Umbenennen';
      const message = document.createElement('p'); message.setAttribute('role', 'status'); body.append(input, apply, message); input.select();
      apply.onclick = () => {
        apply.disabled = true;
        void (async () => {
          if (JSON.stringify(workspace.files) !== JSON.stringify(snapshot.files)) throw new Error('Quelltexte wurden inzwischen geändert. Bitte die Aktion erneut starten.');
          const renamed = await symbol.rename(input.value);
          if (JSON.stringify(workspace.files) !== JSON.stringify(snapshot.files)) throw new Error('Quelltexte wurden inzwischen geändert. Es wurde nichts umbenannt.');
          renamed.activeFile = workspace.activeFile; workspace.replace(renamed); close();
        })().catch(error => { message.textContent = error instanceof Error ? error.message : String(error); }).finally(() => { apply.disabled = false; });
      };
      input.onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); apply.click(); } };
    });
  };
  const menus: ReturnType<typeof mountEditorMenuBar> = mountEditorMenuBar(host.closest<HTMLElement>('.app-shell')!, [
    { label: 'Datei', commands: [
      { label: 'Neue Datei', shortcut: WORKSPACE_SHORTCUTS.newFile, alternatives: [BROWSER_WORKSPACE_SHORTCUTS.newFile], run: () => create(false) },
      { label: 'Neuer Ordner', run: () => create(true) }, null,
      { label: 'Dateien \u00f6ffnen', shortcut: WORKSPACE_SHORTCUTS.openFiles, alternatives: [BROWSER_WORKSPACE_SHORTCUTS.openFiles], run: () => fileInput.click() },
      { label: 'Ordner \u00f6ffnen', shortcut: WORKSPACE_SHORTCUTS.openFolder, run: () => directoryInput.click() },
      { label: 'Workspace \u00f6ffnen', run: () => projectInput.click() }, null,
      ...buttonCommands([['save-button', 'Datei speichern'], ['button-save', 'Datei speichern']]).map(command => ({ ...command, shortcut: WORKSPACE_SHORTCUTS.saveFile })),
      ...buttonCommands([['save-button', 'Datei speichern unter'], ['button-save', 'Datei speichern unter']]).map(command => ({ ...command, shortcut: WORKSPACE_SHORTCUTS.saveAs })),
      { label: 'Workspace speichern', shortcut: WORKSPACE_SHORTCUTS.saveWorkspace, run: saveWorkspace }, null,
      { label: 'Einstellungen', shortcut: { code: 'Comma', primary: true }, run: () => menus.settings() }, null,
      { label: 'Editor schlie\u00dfen', shortcut: WORKSPACE_SHORTCUTS.closeEditor, alternatives: [BROWSER_WORKSPACE_SHORTCUTS.closeEditor, { code: 'F4', primary: true }], enabled: () => !!editorVisible, run: () => closeFile(workspace.activeFile) },
      { label: 'Alle Editoren schlie\u00dfen', shortcut: WORKSPACE_SHORTCUTS.closeAll, enabled: () => openFiles.size > 0, run: () => closeFiles() },
      { label: 'Geschlossenen Editor wieder öffnen', shortcut: WORKSPACE_SHORTCUTS.reopen, enabled: () => closedFiles.some(path => Object.hasOwn(workspace.files, path)), run: reopen }
    ] },
    { label: 'Bearbeiten', commands: [edit('R\u00fcckg\u00e4ngig', 'undo', 'Strg/Cmd+Z'), edit('Wiederholen', 'redo', 'Strg+Y / Cmd+Umschalt+Z'), null,
      edit('Ausschneiden', 'cut', 'Strg/Cmd+X'), edit('Kopieren', 'copy', 'Strg/Cmd+C'), edit('Einf\u00fcgen', 'paste', 'Strg/Cmd+V'), null,
      { label: 'Im Workspace suchen und ersetzen', shortcut: { code: 'KeyF', primary: true, shift: true }, run: workspaceSearch }, null,
      ...EDITOR_EDIT_BINDINGS.map(binding => ({ label: binding.label, shortcut: binding.shortcut, alternatives: binding.alternatives,
        when: options.isEditorFocused, enabled: () => !!editorVisible, run: () => options.edit(binding.command) }))] },
    { label: 'Auswahl', commands: [edit('Alles ausw\u00e4hlen', 'selectAll', 'Strg/Cmd+A'), edit('Aktuelle Zeile ausw\u00e4hlen', 'selectLine')] },
    { label: 'Ansicht', commands: [
      ...options.split ? [{ label: 'Editor teilen', shortcut: { code: 'Backslash', primary: true }, run: options.split }] : [],
      ...options.fold ? [
        { label: 'Block einklappen', shortcut: { code: 'BracketLeft', primary: true, shift: true }, when: options.isEditorFocused, run: () => options.fold!('fold') },
        { label: 'Block ausklappen', shortcut: { code: 'BracketRight', primary: true, shift: true }, when: options.isEditorFocused, run: () => options.fold!('unfold') },
        { label: 'Alle Blöcke einklappen', shortcut: { code: 'KeyK', primary: true, then: { code: 'Digit0', primary: true } }, run: () => options.fold!('foldAll') },
        { label: 'Alle Blöcke ausklappen', shortcut: { code: 'KeyK', primary: true, then: { code: 'KeyJ', primary: true } }, run: () => options.fold!('unfoldAll') }
      ] : [],
      { label: 'Helles Design', checked: () => getEditorTheme() === 'light', run: () => setEditorTheme('light') },
      { label: 'Dunkles Design', checked: () => getEditorTheme() === 'dark', run: () => setEditorTheme('dark') }, null,
      { label: 'Explorer', shortcut: WORKSPACE_SHORTCUTS.explorer, checked: () => visible, run: () => setVisible(!visible) },
      { label: 'Explorer fokussieren', shortcut: WORKSPACE_SHORTCUTS.focusExplorer, run: () => { setVisible(true); rootToggle.focus(); } },
      { label: 'Ergebnis', shortcut: WORKSPACE_SHORTCUTS.output, checked: () => document.querySelector('[data-pane-toggle="result"]')?.getAttribute('aria-expanded') === 'true',
        run: () => document.querySelector<HTMLButtonElement>('[data-pane-toggle="result"]')?.click() },
      ...document.querySelector('[data-result-tab="diagnostics"]') ? [{ label: 'Diagnosen', shortcut: WORKSPACE_SHORTCUTS.problems, run: () => {
        document.querySelector<HTMLButtonElement>('[data-pane-restore="result"]:not([hidden])')?.click();
        document.querySelector<HTMLButtonElement>('[data-result-tab="diagnostics"]')?.click();
      } }] : [],
      { label: 'Variablen', checked: () => {
        const button = document.querySelector('[data-pane-toggle="variables"]');
        return button ? button.getAttribute('aria-expanded') === 'true'
          : document.querySelector('[data-pane-toggle="result"]')?.getAttribute('aria-expanded') === 'true' && !!document.querySelector('#variable-list')?.closest('details')?.open;
      }, run: () => {
        const button = document.querySelector<HTMLButtonElement>('[data-pane-toggle="variables"]');
        if (button) { button.click(); return; }
        const result = document.querySelector<HTMLButtonElement>('[data-pane-toggle="result"]');
        const details = document.querySelector('#variable-list')?.closest('details');
        if (details) {
          details.open = !details.open || result?.getAttribute('aria-expanded') === 'false';
          if (details.open && result?.getAttribute('aria-expanded') === 'false') result.click();
        }
      } },
      { label: 'Editor-Vollbild', shortcut: WORKSPACE_SHORTCUTS.zen, enabled: () => !!editorVisible,
        checked: () => document.querySelector('[data-editor-fullscreen]')?.getAttribute('aria-pressed') === 'true',
        run: () => document.querySelector<HTMLButtonElement>('[data-editor-fullscreen]')?.click() },
      { label: 'Ausgabe im Editor-Vollbild', enabled: () => !!document.querySelector('[data-fullscreen-output-toggle]'),
        checked: () => document.querySelector('[data-fullscreen-output-toggle]')?.getAttribute('aria-pressed') === 'true',
        run: () => document.querySelector<HTMLButtonElement>('[data-fullscreen-output-toggle]')?.click() },
      ...buttonCommands([['button-code', 'Quelltext anzeigen'], ['button-summary', 'Zusammenfassung']])
    ] },
    { label: 'Gehe zu', commands: [
      ...options.selection && options.selectRange ? [
        { label: 'Gehe zu Definition', shortcut: { code: 'F12' }, when: options.isEditorFocused, run: () => symbolAction('definition') },
        { label: 'Referenzen anzeigen', shortcut: { code: 'F12', shift: true }, when: options.isEditorFocused, run: () => symbolAction('references') },
        { label: 'Symbol umbenennen', shortcut: { code: 'F2' }, when: options.isEditorFocused, run: () => symbolAction('rename') }
      ] : [],
      { label: 'Datei', shortcut: WORKSPACE_SHORTCUTS.quickOpen, run: quickOpen },
      { label: 'Nächster Editor', shortcut: WORKSPACE_SHORTCUTS.nextEditor, alternatives: [{ code: 'PageDown', primary: true }], enabled: () => openFiles.size > 1, run: () => switchEditor(1) },
      { label: 'Vorheriger Editor', shortcut: WORKSPACE_SHORTCUTS.previousEditor, alternatives: [{ code: 'PageUp', primary: true }], enabled: () => openFiles.size > 1, run: () => switchEditor(-1) },
      { label: 'Zeile', shortcut: WORKSPACE_SHORTCUTS.goToLine, enabled: () => !!editorVisible, run: () => menus.dialog('Gehe zu Zeile', (body, close) => {
      const form = document.createElement('form'); const input = document.createElement('input');
      input.type = 'number'; input.min = '1'; input.max = String(options.lineCount()); input.required = true; input.value = '1'; input.setAttribute('aria-label', 'Zeilennummer');
      const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = 'Gehe zu';
      form.append(input, submit); body.append(form);
      form.onsubmit = event => { event.preventDefault(); if (form.reportValidity()) { close(); options.goToLine(Number(input.value)); } };
    }) }] },
    { label: 'Ausf\u00fchren', commands: buttonCommands([
      ['validate-button', 'Validieren'], ['run-button', 'Ausf\u00fchren'], ['button-execute', 'Ausf\u00fchren'],
      ['debug-button', 'Debuggen'], ['button-debug', 'Debuggen'], ['trace-button', 'Trace aufzeichnen'],
      ['generate-button', 'Generieren'], ['pretty-button', 'Pretty Print'],
      ['button-run-c', 'C ausf\u00fchren'], ['button-generate-c', 'C generieren und verifizieren'], ['button-run-verifast', 'VeriFast pr\u00fcfen']
    ]).map(command => ({ ...command, shortcut: command.label === 'Ausführen' ? RUN_EDITOR_SHORTCUT.binding
      : command.label === 'Debuggen' ? WORKSPACE_SHORTCUTS.debugView : undefined })) },
    { label: 'Hilfe', commands: [
      { label: 'Befehlspalette', shortcut: WORKSPACE_SHORTCUTS.commands, alternatives: [{ code: 'F1' }], run: () => menus.commandPalette() },
      { label: '\u00dcber Editor und Pseudo2', run: () => menus.dialog('\u00dcber Editor und Pseudo2', body => {
        for (const text of [options.editorName, `Pseudo2 v${PSEUDO2_VERSION}`, 'Parser, Typpr\u00fcfung und Validierung: Langium.',
          'JavaScript-Generierung und Debugger laufen lokal im Browser. Dateien werden erst durch einen Download exportiert.',
          'Verarbeitet werden die aktive Datei und ihre expliziten Imports. Andere Dateien bleiben unabh\u00e4ngig.']) {
          const paragraph = document.createElement('p'); paragraph.textContent = text; body.append(paragraph);
        }
      }) },
      { label: 'Tastenk\u00fcrzel', shortcut: WORKSPACE_SHORTCUTS.shortcuts, run: () => menus.dialog('Tastenk\u00fcrzel', body => {
        const sections = [
          ['Menübefehle', menus.shortcuts()], ['Editor', EDITOR_SHORTCUT_HELP.filter(entry => !menus.shortcuts().some(command => command.label === entry.label))], ['Debugger', DEBUG_SHORTCUT_HELP],
          ['Browser-Alternativen', [{ label: 'Neue Datei', keys: 'Strg/Cmd+Alt+N' }, { label: 'Dateien öffnen', keys: 'Strg/Cmd+Alt+O' },
            { label: 'Editor schließen', keys: 'Strg/Cmd+Alt+W' }, { label: 'Nächster / vorheriger Editor', keys: 'Strg/Cmd+Bild ab / Bild auf' }]],
          ['Navigation', [{ label: 'Men\u00fcs bedienen', keys: 'Pfeiltasten, Enter, Escape' }, { label: 'Kontextmen\u00fc', keys: 'Rechtsklick / Umschalt+F10' },
            { label: 'Datei umbenennen (Explorer/Reiter)', keys: 'F2' }, { label: 'Datei l\u00f6schen (Explorer)', keys: 'Entf' },
            { label: 'Bereichsgr\u00f6\u00dfe \u00e4ndern (Splitter fokussiert)', keys: 'Pfeiltasten / Umschalt+Pfeiltasten / Pos1 / Ende' }]]
        ] as const;
        const note = document.createElement('p');
        note.textContent = 'Zweitastenfolgen werden nacheinander gedrückt. Einige Browser behalten Strg+N/W/Tab für sich; dafür stehen Alternativen und Menüs bereit. Einstellungen erlauben eigene Kürzel für Menübefehle. Debugger-Funktionstasten bleiben reserviert. Terminal und Git benötigen einen zusätzlichen Dienst und sind nicht enthalten.';
        body.append(note);
        for (const [label, entries] of sections) {
          const heading = document.createElement('h3'); heading.textContent = label;
          const list = document.createElement('dl');
          for (const entry of entries) { const term = document.createElement('dt'); term.textContent = entry.label; const keys = document.createElement('dd'); keys.textContent = entry.keys; list.append(term, keys); }
          body.append(heading, list);
        }
      }) }
    ] }
  ]);

  /** Haelt den Root-Knoten vom offenen/geschlossenen Zustand der Sidebar getrennt. */
  function renderRoot(): void {
    rootToggle.setAttribute('aria-expanded', String(rootOpen));
    rootChevron.style.transform = rootOpen ? 'rotate(90deg)' : '';
    tree.hidden = !rootOpen;
  }

  /** Rendert nur Struktur- und Auswahlwechsel, niemals jeden Tastendruck. */
  function render(): void {
    tree.replaceChildren(); tabs.replaceChildren();
    const paths = Object.keys(workspace.files).sort();
    for (const path of [...openFiles]) if (!paths.includes(path)) openFiles.delete(path);
    if (selectedFolder && !workspace.folders.includes(selectedFolder)) selectedFolder = '';
    const lists = new Map<string, HTMLUListElement>([['', tree]]);
    for (const path of workspace.folders) {
      const split = path.lastIndexOf('/'); const parent = split === -1 ? '' : path.slice(0, split);
      const item = document.createElement('li'); const details = document.createElement('details'); details.open = !collapsed.has(path);
      const summary = document.createElement('summary'); summary.dataset.folderPath = path; summary.title = path;
      summary.tabIndex = 0; summary.dataset.selected = String(path === selectedFolder);
      const name = document.createElement('span'); name.className = 'project-name'; name.textContent = path.slice(split + 1);
      summary.append(icon('chevron', 'project-chevron'), icon('folder'), name);
      summary.onclick = () => { selectedFolder = path; };
      const children = document.createElement('ul'); details.append(summary, children); item.append(details); lists.get(parent)?.append(item); lists.set(path, children);
      details.ontoggle = () => { if (!details.isConnected) return; if (details.open) collapsed.delete(path); else collapsed.add(path); };
    }
    for (const path of paths) {
      const parent = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
      const item = document.createElement('li'); const button = document.createElement('button'); button.type = 'button'; button.className = 'project-file';
      const name = document.createElement('span'); name.className = 'project-name'; name.textContent = path.split('/').pop()!;
      button.append(icon('file', 'project-file-icon'), name);
      button.title = path === workspace.activeFile ? `${path} (aktives Programm)` : path; button.dataset.filePath = path;
      button.draggable = true;
      button.ondragstart = event => {
        if (!event.dataTransfer) return;
        closeMenu(); draggedFile = path;
        event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('application/x-pseudo2-file', path);
      };
      button.ondragend = () => { draggedFile = undefined; clearDropTarget(); };
      button.setAttribute('aria-current', String(path === workspace.activeFile && openFiles.has(path)));
      if (path === workspace.activeFile && openFiles.has(path)) {
        const mark = icon('play', 'project-entry-mark'); button.append(mark);
      }
      button.onclick = () => { selectedFolder = parent; openFile(path); };
      item.append(button); lists.get(parent)?.append(item);
    }
    for (const path of openFiles) {
      const tab = document.createElement('div'); tab.className = 'project-tab'; tab.dataset.tabPath = path;
      tab.dataset.active = String(path === workspace.activeFile);
      const button = document.createElement('button'); button.type = 'button'; button.role = 'tab';
      button.append(icon('file', 'project-file-icon'), document.createTextNode(path.split('/').pop()!)); button.title = path;
      button.setAttribute('aria-label', path); button.setAttribute('aria-selected', String(path === workspace.activeFile));
      button.tabIndex = path === workspace.activeFile ? 0 : -1;
      button.onclick = () => openFile(path); tab.append(button);
      action(tab, 'close', `${path} schlie\u00dfen`, () => closeFile(path)).classList.add('project-tab-close');
      tab.onauxclick = event => { if (event.button === 1) { event.preventDefault(); closeFile(path); } };
      tabs.append(tab);
    }
    const nextVisible = openFiles.has(workspace.activeFile);
    tabs.hidden = openFiles.size === 0;
    empty.hidden = nextVisible; content.dataset.editorEmpty = String(!nextVisible);
    savePreference('tabs', JSON.stringify([...openFiles]));
    if (nextVisible !== editorVisible) { editorVisible = nextVisible; options.onEditorVisibilityChange(nextVisible); }
    renderRoot();
  }
  const context = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-folder-path],[data-file-path]') : null;
    const path = target?.dataset.folderPath ?? target?.dataset.filePath;
    const folder = target?.dataset.folderPath ?? (path?.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '');
    event.preventDefault(); target?.focus(); openMenu(event.clientX, event.clientY, folder, path);
  };
  explorer.addEventListener('contextmenu', context);
  tabs.addEventListener('contextmenu', event => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-tab-path]') : null;
    if (target?.dataset.tabPath) { event.preventDefault(); openMenu(event.clientX, event.clientY, '', target.dataset.tabPath, true); }
  });
  tabs.addEventListener('keydown', event => {
    if (!(event.target instanceof HTMLElement) || event.target.role !== 'tab' || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); const paths = [...openFiles]; const index = paths.indexOf(workspace.activeFile);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? paths.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + paths.length) % paths.length;
    openFile(paths[next]); tabs.querySelector<HTMLButtonElement>('[aria-selected=true]')?.focus();
  });
  const dismiss = (event: PointerEvent) => { if (menu && !menu.contains(event.target as Node)) closeMenu(); };
  const key = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || document.querySelector('dialog[open]')) return;
    const target = document.activeElement instanceof Element ? document.activeElement.closest<HTMLElement>('[data-file-path],[data-tab-path]') : null;
    const path = target?.dataset.filePath ?? target?.dataset.tabPath;
    if (path && (event.key === 'F2' || (event.key === 'Delete' && explorer.contains(target)))) {
      event.preventDefault();
      if (event.key === 'F2') renameFileDialog(path); else deleteFileDialog(path);
      return;
    }
    if (menu) {
      const items = [...menu.querySelectorAll<HTMLButtonElement>('button')];
      const index = items.indexOf(document.activeElement as HTMLButtonElement);
      if (event.key === 'Escape') { event.preventDefault(); closeMenu(true); }
      else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
      }
    } else if ((event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) && explorer.contains(document.activeElement)) {
      event.preventDefault();
      const target = document.activeElement as HTMLElement;
      const rect = target.getBoundingClientRect();
      const path = target.dataset.folderPath ?? target.dataset.filePath;
      const folder = target.dataset.folderPath ?? (path?.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '');
      openMenu(rect.left + 10, rect.bottom, folder, path);
    }
  };
  const dismissOnMove = () => closeMenu();
  document.addEventListener('pointerdown', dismiss, true);
  document.addEventListener('keydown', key);
  window.addEventListener('resize', dismissOnMove);
  window.addEventListener('blur', dismissOnMove);
  render();
  let previousActive = workspace.activeFile;
  let previousSource = workspace.source;
  const unsubscribe = workspace.subscribe((kind, change) => {
    if (kind === 'content') { previousSource = workspace.source; return; }
    const move = change?.type === 'move' ? change : undefined;
    if (change?.type === 'delete') openFiles.delete(change.path);
    if (move) {
      const paths = [...openFiles].map(path => path === move.from ? move.to : path);
      openFiles.clear(); paths.forEach(path => openFiles.add(path));
      previousActive = previousActive === move.from ? move.to : previousActive;
      selectedFolder = move.to.includes('/') ? move.to.slice(0, move.to.lastIndexOf('/')) : '';
      rootOpen = true;
      const parts = selectedFolder.split('/');
      for (let index = 1; index <= parts.length; index++) collapsed.delete(parts.slice(0, index).join('/'));
    }
    if (workspace.activeFile && !change && (kind === 'active' || openFiles.size || previousActive !== workspace.activeFile || previousSource !== workspace.source)) openFiles.add(workspace.activeFile);
    previousActive = workspace.activeFile; previousSource = workspace.source;
    const activeParts = workspace.activeFile.split('/');
    for (let index = 1; index < activeParts.length; index++) collapsed.delete(activeParts.slice(0, index).join('/'));
    if (kind === 'structure') { closeMenu(); clearDropTarget(); draggedFile = undefined; }
    render();
  });
  return () => {
    disposed = true; importRequest++; closeMenu(); menus.dispose(); observer.disconnect(); splitter.dispose(); unsubscribe();
    dialogs.forEach(dialog => { dialog.remove(); }); inputs.forEach(input => input.remove());
    document.removeEventListener('pointerdown', dismiss, true); document.removeEventListener('keydown', key);
    window.removeEventListener('resize', dismissOnMove); window.removeEventListener('blur', dismissOnMove);
    host.replaceChildren(...[...content.childNodes].filter(node => node !== tabs && node !== empty)); host.classList.remove('project-editor-shell');
  };
}

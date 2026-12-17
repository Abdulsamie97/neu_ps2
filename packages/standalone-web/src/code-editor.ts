/** Lokal eingebettete CodeMirror-Ansichten für das Offline-Bundle. */
import { Annotation, Compartment, EditorSelection, EditorState, StateEffect, StateField, type Extension } from '@codemirror/state';
import { Decoration, EditorView, GutterMarker, drawSelection, gutter, highlightActiveLine, keymap, lineNumbers, rectangularSelection, type DecorationSet } from '@codemirror/view';
import { cursorMatchingBracket, defaultKeymap, history, historyKeymap, indentLess, indentMore, isolateHistory, redo, selectAll, undo } from '@codemirror/commands';
import { codeFolding, foldAll, foldCode, foldGutter, foldService, foldedRanges, indentUnit, unfoldAll, unfoldCode, unfoldEffect } from '@codemirror/language';
import { SearchQuery, closeSearchPanel, findNext, findPrevious, getSearchQuery, openSearchPanel, replaceAll, replaceNext, search, setSearchQuery } from '@codemirror/search';
import { createPaneSeparator } from 'pseudo2-language/browser/pane-layout';
import { getEditorSettings, subscribeEditorSettings } from 'pseudo2-language/browser/editor-settings';
import { textareaEdit } from 'pseudo2-language/browser/textarea-commands';
import { isLineCommentShortcut, type EditorEditCommand } from 'pseudo2-language/browser/editor-shortcuts';
import type { Pseudo2Workspace } from 'pseudo2-language';
import type { EditorBreakpoint } from 'pseudo2-language/browser/debug-breakpoints';

const synchronized = Annotation.define<boolean>();
const presentation = StateEffect.define<{ decorations: DecorationSet; points: EditorBreakpoint[] }>();
const painted = StateField.define({
  create: () => ({ decorations: Decoration.none, points: [] as EditorBreakpoint[] }),
  update(value, transaction) {
    let next = { decorations: value.decorations.map(transaction.changes), points: value.points };
    for (const effect of transaction.effects) if (effect.is(presentation)) next = effect.value;
    return next;
  },
  provide: field => EditorView.decorations.from(field, value => value.decorations)
});

class BreakpointMarker extends GutterMarker {
  constructor(readonly line: number, readonly breakpoint?: EditorBreakpoint, private readonly onToggle?: (condition: boolean) => void) { super(); }
  override eq(other: GutterMarker) { return other instanceof BreakpointMarker && this.line === other.line && JSON.stringify(this.breakpoint) === JSON.stringify(other.breakpoint); }
  override toDOM() {
    const button = document.createElement('button'); button.type = 'button';
    button.className = `breakpoint-toggle${this.breakpoint ? ' active' : ''}${this.breakpoint && !this.breakpoint.enabled ? ' disabled' : ''}${this.breakpoint?.condition ? ' conditional' : ''}`;
    button.dataset.breakpointLine = String(this.line); button.setAttribute('aria-label', `Haltepunkt in Zeile ${this.line}`);
    button.setAttribute('aria-pressed', String(!!this.breakpoint));
    button.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.onToggle?.(event.shiftKey); } };
    return button;
  }
}

interface Pane { path: string; view: EditorView; element: HTMLElement; picker: HTMLSelectElement; states: Map<string, EditorState>; scroll: Map<string, ReturnType<EditorView['scrollSnapshot']>>; extensions: Extension[] }
interface Options {
  workspace: Pseudo2Workspace;
  highlight: (source: string, path: string) => string;
  folds: (source: string) => { from: number; to: number }[];
  breakpoint: (line: number, condition: boolean) => void;
  completionOpen: () => boolean;
  changedView: () => void;
}

/** Die versteckte Textarea bleibt die explizite Schnittstelle zur bestehenden Ausführung. */
export class StandaloneCodeEditor {
  private readonly group = document.createElement('div');
  private readonly panes: Pane[] = [];
  private readonly appearance = new Compartment();
  private active!: Pane;
  private syncing = false;
  private pendingInput = false;
  private splitSeparator?: ReturnType<typeof createPaneSeparator>;
  private readonly unsubscribe: () => void;
  private readonly resize: ResizeObserver;
  private readonly unsubscribeWorkspace: () => void;

  constructor(private readonly host: HTMLElement, private readonly source: HTMLTextAreaElement, private readonly options: Options) {
    host.classList.add('uses-code-editor'); this.group.className = 'code-editor-group'; host.append(this.group);
    this.active = this.createPane(options.workspace.activeFile);
    this.active.element.classList.add('active');
    this.resize = new ResizeObserver(() => { this.group.dataset.axis = this.group.clientWidth < 400 ? 'horizontal' : 'vertical'; this.splitSeparator?.refresh(); });
    this.resize.observe(this.group);
    this.unsubscribeWorkspace = options.workspace.subscribe((_kind, change) => {
      if (change?.type === 'move') for (const pane of this.panes) {
        if (pane.path === change.from) pane.path = change.to;
        const state = pane.states.get(change.from); if (state) { pane.states.delete(change.from); pane.states.set(change.to, state); }
        const scroll = pane.scroll.get(change.from); if (scroll) { pane.scroll.delete(change.from); pane.scroll.set(change.to, scroll); }
      }
    });
    source.addEventListener('select', () => {
      if (this.syncing || source.value !== this.active.view.state.doc.toString()) return;
      const current = this.active.view.state.selection.main;
      if (current.from !== source.selectionStart || current.to !== source.selectionEnd) this.reveal(source.selectionStart, source.selectionEnd);
    });
    this.unsubscribe = subscribeEditorSettings(() => {
      for (const pane of this.panes) pane.view.dispatch({ effects: this.appearance.reconfigure(this.visualSettings()) });
    });
  }

  private visualSettings(): Extension[] {
    const settings = getEditorSettings();
    return [EditorView.theme({ '&': { fontSize: `${settings.fontSize}px` }, '.cm-scroller': { fontFamily: '"Cascadia Code", Consolas, "Courier New", monospace', lineHeight: '1.55' } }),
      EditorState.tabSize.of(settings.tabSize), indentUnit.of(' '.repeat(settings.tabSize)), ...settings.wordWrap ? [EditorView.lineWrapping] : []];
  }

  get view() { return this.active.view; }
  get dom() { return this.view.dom; }
  hasFocus() { return this.view.hasFocus; }
  focus() {
    const range = this.view.state.selection.main;
    if (this.source.value === this.view.state.doc.toString() && (range.from !== this.source.selectionStart || range.to !== this.source.selectionEnd)) {
      this.view.dispatch({ selection: EditorSelection.single(this.source.selectionStart, this.source.selectionEnd) });
    }
    this.view.focus();
  }
  coords(offset: number): DOMRect | undefined {
    const box = this.view.coordsAtPos(Math.min(offset, this.view.state.doc.length));
    return box ? new DOMRect(box.left, box.top, Math.max(1, box.right - box.left), box.bottom - box.top) : undefined;
  }

  private activate(pane: Pane): void {
    if (pane === this.active || this.syncing) return;
    this.active = pane;
    this.options.workspace.open(pane.path);
    this.copyToSource(false); this.options.changedView();
    this.group.querySelectorAll('.code-editor-pane').forEach(element => element.classList.toggle('active', element === pane.element));
  }

  private createPane(path: string): Pane {
    const element = document.createElement('section'); element.className = 'code-editor-pane';
    const header = document.createElement('div'); header.className = 'code-editor-pane-header';
    const picker = document.createElement('select'); picker.setAttribute('aria-label', 'Datei in dieser Editoransicht'); header.append(picker);
    const close = document.createElement('button'); close.type = 'button'; close.textContent = '×';
    close.setAttribute('aria-label', 'Geteilte Ansicht schließen'); close.onclick = () => this.closeSplit(); header.append(close);
    const mount = document.createElement('div'); mount.className = 'code-editor-mount'; element.append(header, mount); this.group.append(element);
    const pane = { path, element, picker, states: new Map<string, EditorState>(), scroll: new Map<string, ReturnType<EditorView['scrollSnapshot']>>() } as Pane;
    const extensions: Extension[] = [history(), drawSelection(), rectangularSelection(), lineNumbers(), highlightActiveLine(), painted,
      this.appearance.of(this.visualSettings()), EditorState.allowMultipleSelections.of(true),
      EditorView.contentAttributes.of({ 'aria-label': 'Pseudo2-Quelltext', spellcheck: 'false' }),
      EditorView.updateListener.of(update => {
        if (pane !== this.active || this.syncing) return;
        if (update.docChanged || update.selectionSet) this.copyToSource(update.docChanged);
      }),
      EditorView.domEventHandlers({
        focus: () => { this.activate(pane); return false; },
        scroll: () => { if (pane === this.active) this.source.dispatchEvent(new Event('scroll')); return false; },
        keydown: event => {
          if (event.isComposing || event.getModifierState('AltGraph')) return false;
          if (event.key === 'Escape' && !this.options.completionOpen() && pane.view.dom.querySelector('.textarea-find')) {
            closeSearchPanel(pane.view); pane.view.focus(); return true;
          }
          if (isLineCommentShortcut(event)) { void this.edit('toggleComment'); return true; }
          const command = event.ctrlKey || event.metaKey;
          if (this.options.completionOpen() && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(event.key)
            || command && ['Space', 'KeyI'].includes(event.code) || event.key === 'Escape') {
            const forwarded = new KeyboardEvent('keydown', { key: event.key, code: event.code, ctrlKey: event.ctrlKey,
              metaKey: event.metaKey, altKey: event.altKey, shiftKey: event.shiftKey, cancelable: true });
            this.source.dispatchEvent(forwarded); return forwarded.defaultPrevented;
          }
          return false;
        },
        click: () => { this.source.dispatchEvent(new Event('click')); return false; },
        keyup: event => { this.source.dispatchEvent(new KeyboardEvent('keyup', { key: event.key })); return false; }
      }),
      keymap.of([...defaultKeymap, ...historyKeymap, { key: 'Tab', run: indentMore }, { key: 'Shift-Tab', run: indentLess }]),
      foldService.of((state, from) => this.options.folds(state.doc.toString()).find(range => state.doc.lineAt(range.from).from === from) ?? null),
      codeFolding(), foldGutter(),
      gutter({ class: 'cm-breakpoints', lineMarker: (view, line) => new BreakpointMarker(view.state.doc.lineAt(line.from).number,
        view.state.field(painted).points.find(point => point.line === view.state.doc.lineAt(line.from).number),
        condition => { this.activate(pane); this.options.breakpoint(view.state.doc.lineAt(line.from).number, condition); }),
        lineMarkerChange: update => update.transactions.some(transaction => transaction.effects.some(effect => effect.is(presentation))),
        domEventHandlers: { mousedown: (view, line, event) => { this.activate(pane); this.options.breakpoint(view.state.doc.lineAt(line.from).number, (event as MouseEvent).shiftKey); return true; } } }),
      search({ top: true, createPanel: createSearchPanel, scrollToMatch: range => EditorView.scrollIntoView(range, { x: 'center', y: 'center' }) }),
      EditorState.phrases.of({ 'Fold line': 'Block einklappen', 'Unfold line': 'Block ausklappen', 'Folded lines': 'Eingeklappte Zeilen' })
    ];
    pane.extensions = extensions;
    pane.view = new EditorView({ parent: mount, state: EditorState.create({ doc: this.options.workspace.files[path] ?? '', extensions }) });
    picker.onchange = () => {
      pane.scroll.set(pane.path, pane.view.scrollSnapshot());
      pane.states.set(pane.path, pane.view.state); pane.path = picker.value;
      const state = pane.states.get(pane.path) ?? EditorState.create({ doc: this.options.workspace.files[pane.path], extensions });
      pane.view.setState(state); const scroll = pane.scroll.get(pane.path); if (scroll) pane.view.dispatch({ effects: scroll });
      this.activate(pane); this.options.workspace.open(pane.path); this.copyToSource(false); this.options.changedView();
    };
    this.panes.push(pane); this.refreshPickers(); return pane;
  }

  private copyToSource(changed: boolean) {
    if (!this.active) return;
    const view = this.view, selection = view.state.selection.main;
    this.syncing = true;
    this.source.value = view.state.doc.toString(); this.source.setSelectionRange(selection.from, selection.to);
    this.syncing = false;
    if (changed && !this.pendingInput) {
      this.pendingInput = true;
      queueMicrotask(() => { this.pendingInput = false; this.copyToSource(false); this.source.dispatchEvent(new Event('input', { bubbles: true })); });
    }
  }

  private refreshPickers() {
    const files = Object.keys(this.options.workspace.files).sort();
    for (const pane of this.panes) {
      if ([...pane.picker.options].map(option => option.value).join('\n') !== files.join('\n')) {
        pane.picker.replaceChildren(...files.map(path => { const option = document.createElement('option'); option.value = option.textContent = path; return option; }));
      }
      pane.picker.value = pane.path;
    }
  }

  sync(path: string, layer: HTMLElement, points: EditorBreakpoint[], trace?: number): void {
    if (this.syncing || !this.active) return;
    this.syncing = true;
    try {
      const pane = this.active;
      if (pane.path !== path) {
        const query = getSearchQuery(pane.view.state), searching = !!pane.view.dom.querySelector('.textarea-find');
        pane.scroll.set(pane.path, pane.view.scrollSnapshot());
        pane.states.set(pane.path, pane.view.state); pane.path = path;
        const saved = pane.states.get(path);
        if (saved && saved.doc.toString() === this.source.value) pane.view.setState(saved);
        else pane.view.setState(EditorState.create({ doc: this.source.value, extensions: pane.extensions }));
        const scroll = pane.scroll.get(path); if (saved && scroll) pane.view.dispatch({ effects: scroll });
        if (searching) { pane.view.dispatch({ effects: setSearchQuery.of(query) }); openSearchPanel(pane.view); }
      } else if (pane.view.state.doc.toString() !== this.source.value) {
        pane.view.dispatch({ changes: { from: 0, to: pane.view.state.doc.length, insert: this.source.value }, annotations: [synchronized.of(true), isolateHistory.of('full')] });
      }
      const from = Math.min(this.source.selectionStart, pane.view.state.doc.length), to = Math.min(this.source.selectionEnd, pane.view.state.doc.length);
      if (pane.view.state.selection.main.from !== from || pane.view.state.selection.main.to !== to) pane.view.dispatch({ selection: EditorSelection.single(from, to) });
      for (const target of this.panes) {
        for (const cached of target.states.keys()) if (!Object.hasOwn(this.options.workspace.files, cached)) { target.states.delete(cached); target.scroll.delete(cached); }
        if (target !== pane && !Object.hasOwn(this.options.workspace.files, target.path)) {
          target.path = path; target.view.setState(EditorState.create({ doc: this.source.value, extensions: target.extensions }));
        }
        if (target !== pane && Object.hasOwn(this.options.workspace.files, target.path)) {
          const source = this.options.workspace.files[target.path];
          if (target.view.state.doc.toString() !== source) target.view.dispatch({ changes: { from: 0, to: target.view.state.doc.length, insert: source }, annotations: synchronized.of(true) });
        }
        const container = target === pane ? layer : document.createElement('div');
        if (target !== pane) container.innerHTML = this.options.highlight(target.view.state.doc.toString(), target.path);
        const decorations: { from: number; to: number; value: Decoration }[] = [];
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT); let offset = 0, node: Node | null;
        while ((node = walker.nextNode())) {
          const classes: string[] = []; const attributes: Record<string, string> = {};
          for (let parent = node.parentElement; parent && parent !== container; parent = parent.parentElement) {
            classes.push(...parent.classList);
            for (const attribute of parent.attributes) if (attribute.name.startsWith('data-')) attributes[attribute.name] = attribute.value;
          }
          const end = Math.min(offset + node.textContent!.length, target.view.state.doc.length);
          if (classes.length && end > offset) decorations.push({ from: offset, to: end, value: Decoration.mark({ class: [...new Set(classes)].join(' '), attributes }) });
          offset = end;
        }
        if (target === pane && trace && trace <= target.view.state.doc.lines) decorations.push({ from: target.view.state.doc.line(trace).from, to: target.view.state.doc.line(trace).from, value: Decoration.line({ class: 'cm-trace-line' }) });
        target.view.dispatch({ effects: presentation.of({ decorations: Decoration.set(decorations.map(range => range.value.range(range.from, range.to)), true), points: target === pane ? points : [] }) });
      }
      this.refreshPickers();
    } finally { this.syncing = false; }
  }

  reveal(from: number, to = from) {
    from = Math.min(from, this.view.state.doc.length); to = Math.min(to, this.view.state.doc.length);
    const effects = [EditorView.scrollIntoView(EditorSelection.range(from, to), { x: 'center', y: 'center' })];
    foldedRanges(this.view.state).between(0, this.view.state.doc.length, (start, end) => { if (start <= from && from <= end) effects.push(unfoldEffect.of({ from: start, to: end })); });
    this.view.dispatch({ selection: EditorSelection.single(from, to), effects }); this.copyToSource(false);
  }

  split() {
    if (this.panes.length > 1) { this.panes[1].view.focus(); return; }
    const path = Object.keys(this.options.workspace.files).find(path => path !== this.active.path) ?? this.active.path;
    const right = this.createPane(path); this.group.classList.add('is-split');
    const separator = this.splitSeparator = createPaneSeparator({ label: 'Größe der Editoransichten', orientation: () => this.group.clientWidth < 400 ? 'horizontal' : 'vertical',
      value: () => this.group.clientWidth < 400 ? this.panes[0].element.clientHeight : this.panes[0].element.clientWidth,
      bounds: () => { const size = this.group.clientWidth < 400 ? this.group.clientHeight : this.group.clientWidth; return [size * .2, size * .8]; },
      change: value => { const size = this.group.clientWidth < 400 ? this.group.clientHeight : this.group.clientWidth; this.panes[0].element.style.flex = `0 0 ${value / size * 100}%`; },
      reset: () => { this.panes[0].element.style.flex = ''; } });
    this.panes[0].element.after(separator.element); this.sync(this.active.path, this.host.querySelector('#highlight-layer')!, [], undefined); right.view.focus();
  }
  closeSplit() {
    if (this.panes.length < 2) return;
    this.activate(this.panes[0]); const removed = this.panes.pop()!;
    removed.view.destroy(); removed.element.remove();
    this.splitSeparator?.dispose(); this.splitSeparator = undefined; this.group.classList.remove('is-split'); this.panes[0].element.style.flex = ''; this.focus();
  }
  fold(command: 'fold' | 'unfold' | 'foldAll' | 'unfoldAll') { ({ fold: foldCode, unfold: unfoldCode, foldAll, unfoldAll })[command](this.view); }

  async edit(command: EditorEditCommand): Promise<void> {
    this.focus(); const view = this.view;
    if (command === 'undo') { undo(view); return; } if (command === 'redo') { redo(view); return; }
    if (command === 'selectAll') { selectAll(view); return; }
    if (command === 'matchingBracket') { cursorMatchingBracket(view); return; }
    if (command === 'find' || command === 'replace') {
      openSearchPanel(view);
      queueMicrotask(() => { const input = view.dom.querySelector<HTMLInputElement>('[main-field]'); input?.focus(); input?.select(); });
      return;
    }
    if (command === 'findNext') { openSearchPanel(view); findNext(view); return; }
    if (command === 'findPrevious') { openSearchPanel(view); findPrevious(view); return; }
    const range = view.state.selection.main;
    if (command === 'selectLine') { const line = view.state.doc.lineAt(range.head); view.dispatch({ selection: { anchor: line.from, head: Math.min(view.state.doc.length, line.to + 1) } }); return; }
    if (['cut', 'copy', 'paste'].includes(command)) {
      const source = view.state.doc.toString(), version = view.state;
      const line = view.state.doc.lineAt(range.head), from = range.empty ? line.from : range.from, to = range.empty ? Math.min(source.length, line.to + 1) : range.to;
      let text = '';
      if (command === 'copy' || command === 'cut') { await navigator.clipboard.writeText(source.slice(from, to)); if (command === 'copy') return; }
      else text = await navigator.clipboard.readText();
      if (view !== this.view || version !== view.state) throw new Error('Der Editor wurde inzwischen geändert. Bitte erneut versuchen.');
      view.dispatch({ changes: { from: command === 'paste' ? range.from : from, to: command === 'paste' ? range.to : to, insert: text } }); return;
    }
    const edit = textareaEdit(view.state.doc.toString(), range.from, range.to, command);
    if (edit) view.dispatch({ changes: { from: edit.start, to: edit.end, insert: edit.text }, selection: { anchor: edit.anchor, head: edit.head }, scrollIntoView: true, annotations: isolateHistory.of('full') });
  }
  dispose() { this.unsubscribe(); this.unsubscribeWorkspace(); this.resize.disconnect(); this.panes.forEach(pane => pane.view.destroy()); }
}

/** Suchoberfläche mit nativen CodeMirror-Markierungen und deutschen Beschriftungen. */
function createSearchPanel(view: EditorView) {
  const form = document.createElement('form'); form.className = 'textarea-find cm-search'; form.setAttribute('role', 'search');
  const query = document.createElement('input'); query.type = 'search'; query.placeholder = 'Suchen'; query.setAttribute('aria-label', 'Suchen'); query.setAttribute('main-field', 'true');
  const replacement = document.createElement('input'); replacement.placeholder = 'Ersetzen'; replacement.setAttribute('aria-label', 'Ersetzen durch');
  const status = document.createElement('span'); status.setAttribute('role', 'status');
  const flags = new Map<string, HTMLInputElement>(); form.append(query, replacement, status);
  for (const [name, label] of [['caseSensitive', 'Groß-/Kleinschreibung'], ['wholeWord', 'Ganze Wörter'], ['regexp', 'Regulärer Ausdruck']]) {
    const wrapper = document.createElement('label'), input = document.createElement('input'); input.type = 'checkbox'; input.setAttribute('aria-label', label);
    wrapper.append(input, document.createTextNode(label)); form.append(wrapper); flags.set(name, input);
  }
  const updateStatus = () => {
    const active = getSearchQuery(view.state); if (!active.search) { status.textContent = ''; return; }
    if (!active.valid) { status.textContent = 'Ungültiger regulärer Ausdruck'; return; }
    let total = 0, index = 0; const cursor = active.getCursor(view.state.doc);
    for (let result = cursor.next(); !result.done && total < 10000; result = cursor.next()) { total++; if (result.value.from === view.state.selection.main.from) index = total; }
    status.textContent = !total ? 'Keine Treffer' : index ? `${index} von ${total}` : `${total} Treffer`;
  };
  const apply = () => {
    const active = new SearchQuery({ search: query.value, replace: replacement.value,
      caseSensitive: flags.get('caseSensitive')!.checked, wholeWord: flags.get('wholeWord')!.checked, regexp: flags.get('regexp')!.checked });
    view.dispatch({ effects: setSearchQuery.of(active) });
    if (active.valid && active.search) {
      let result = active.getCursor(view.state.doc, view.state.selection.main.from).next();
      if (result.done) result = active.getCursor(view.state.doc).next();
      if (!result.done) {
        const range = EditorSelection.range(result.value.from, result.value.to);
        view.dispatch({ selection: range, effects: EditorView.scrollIntoView(range, { x: 'center', y: 'center' }) });
      }
    }
    updateStatus();
  };
  const button = (label: string, text: string, action: () => void) => {
    const element = document.createElement('button'); element.type = 'button'; element.textContent = text; element.setAttribute('aria-label', label); element.title = label;
    element.onclick = () => { action(); updateStatus(); }; form.append(element);
  };
  button('Vorheriger Treffer', '↑', () => { findPrevious(view); }); button('Nächster Treffer', '↓', () => { findNext(view); });
  button('Treffer ersetzen', 'Ersetzen', () => { replaceNext(view); }); button('Alle Treffer ersetzen', 'Alle', () => { replaceAll(view); });
  button('Suche schließen', '×', () => { closeSearchPanel(view); view.focus(); });
  form.oninput = apply; form.onsubmit = event => { event.preventDefault(); findNext(view); updateStatus(); };
  form.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeSearchPanel(view); view.focus(); }
    else if (event.key === 'Enter' || event.key === 'F3') { event.preventDefault(); event.stopPropagation(); (event.shiftKey ? findPrevious : findNext)(view); updateStatus(); }
  }, true);
  const active = getSearchQuery(view.state); query.value = active.search; replacement.value = active.replace;
  for (const [name, input] of flags) input.checked = !!active[name as 'caseSensitive' | 'wholeWord' | 'regexp'];
  return { dom: form, top: true, mount: () => { queueMicrotask(apply); }, update: updateStatus };
}

/**
 * @file pane-layout.ts
 * @brief Gemeinsame, per Pointer und Tastatur verschiebbare Bereichsgrenzen.
 * @author Abdul
 */

type Orientation = 'vertical' | 'horizontal';

/** Beschreibt eine Grenze unabhaengig von Grid, Sidebar oder Ausgabeabschnitt. */
export interface PaneSeparatorOptions {
  label: string;
  orientation: () => Orientation;
  value: () => number;
  bounds: () => [number, number];
  change: (value: number) => void;
  commit?: () => void;
  reset?: () => void;
}

const STYLE = `
.pane-separator{position:relative;z-index:8;flex:none;touch-action:none;outline:none;background:var(--ps2-border);box-sizing:border-box}
.pane-separator[aria-orientation=vertical]{width:5px;min-width:5px;cursor:col-resize}
.pane-separator[aria-orientation=horizontal]{height:5px;min-height:5px;cursor:row-resize}
.pane-separator::after{position:absolute;inset:0;content:'';transition:background .1s}
.pane-separator:hover::after,.pane-separator:focus-visible::after,.pane-separator.is-dragging::after{background:#0078d4}
.pane-separator[hidden]{display:none}
.pane-resizing,.pane-resizing *{user-select:none!important;cursor:inherit!important}
.pane-layout{display:grid!important;min-width:0;min-height:0;overflow:hidden!important;gap:0!important}
.pane-layout>.pane-separator{width:auto;height:auto;align-self:stretch}
.pane-layout>[hidden]{display:none!important}
.pane-layout>.editor-pane,.pane-layout>.result-pane,.pane-layout>.output-pane,.pane-layout>.variables-pane{min-width:0;min-height:0;max-height:none}
.pane-layout[data-pane-axis=horizontal]{height:max(850px,130dvh);min-height:850px;flex:none}
.pane-layout[data-pane-axis=horizontal] #monaco-editor-root{height:auto;min-height:0}
.pane-section-resizable{flex-shrink:0;min-height:32px;overflow:auto;box-sizing:border-box}
.pane-section-resizable[data-pane-sized]>pre,.pane-section-resizable[data-pane-sized]>details>pre{max-height:none}
.pane-section-handle{margin:-6px 0;min-height:5px}
.pane-icon{font:normal normal normal 16px/1 codicon!important;text-transform:none}
.pane-toggle-host,.pane-fullscreen-host{position:relative;padding-inline-end:36px!important}
.pane-fullscreen-host{min-height:30px;flex-shrink:0;box-sizing:border-box}
.pane-fullscreen-host.has-fullscreen-output{padding-inline-end:68px!important}
.pane-control.pane-fullscreen-output-toggle{inset-inline-end:34px}
.pane-fullscreen-output-toggle[aria-pressed=true]{color:var(--ps2-link)!important;background:var(--ps2-hover)!important}
.pane-fullscreen-output{display:flex!important;flex-direction:column;flex:0 0 clamp(100px,28dvh,360px);min-height:80px;max-height:60dvh;min-width:0;padding:0!important;overflow:hidden;border:0!important;border-top:1px solid var(--ps2-border)!important;background:var(--ps2-output);color:var(--ps2-text)}
.pane-fullscreen-output[hidden]{display:none!important}
.pane-fullscreen-output>pre{flex:1;min-height:0;margin:0;padding:12px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 Consolas,monospace;color:inherit;background:inherit}
.pane-control{display:inline-flex!important;align-items:center;justify-content:center;position:absolute;inset-block-start:4px;inset-inline-end:4px;width:26px;height:26px;min-height:0!important;padding:0!important;border:0!important;border-radius:4px!important;background:transparent!important;color:inherit!important;cursor:pointer}
.pane-control:hover,.pane-restore:hover{background:var(--ps2-hover)!important;color:var(--ps2-text)!important}
.pane-control:focus-visible,.pane-restore:focus-visible{outline:1px solid #007fd4;outline-offset:-2px}
.pane-heading{display:flex;align-items:center;flex:none;min-height:34px;background:var(--ps2-surface);color:var(--ps2-text);font:600 12px 'Segoe UI',Arial,sans-serif;padding:0 10px;text-transform:uppercase}
.pane-tab-heading{padding:0}.pane-tab-heading>.result-tabs{flex:1;min-width:0}
.pane-restore{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:12px;min-width:0;min-height:0;padding:8px 0!important;border:0!important;border-radius:0!important;background:var(--ps2-surface)!important;color:var(--ps2-text)!important;font:12px 'Segoe UI',Arial,sans-serif!important;cursor:pointer;overflow:hidden}
.pane-restore-label{writing-mode:vertical-rl;white-space:nowrap}
.pane-layout[data-pane-axis=horizontal]>.pane-restore{flex-direction:row;padding:0 10px!important}
.pane-layout[data-pane-axis=horizontal] .pane-restore-label{writing-mode:horizontal-tb}
.pane-layout[data-pane-axis=horizontal] .pane-toggle-icon{transform:rotate(90deg)}
.pane-restore .pane-toggle-icon{rotate:180deg}
body.pane-editor-fullscreen-open{overflow:hidden!important}
.pane-editor-fullscreen{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;z-index:2000;background:var(--ps2-editor)}
.pane-editor-fullscreen>.project-activity,.pane-editor-fullscreen>.project-explorer,.pane-editor-fullscreen>[data-explorer-splitter]{display:none!important}
.pane-editor-fullscreen #monaco-editor-root{height:auto;min-height:0}
`;

/** Installiert den gemeinsamen Stil nur einmal je Browserdokument. */
function installStyle(): void {
  if (document.getElementById('pseudo2-pane-style')) return;
  const style = document.createElement('style');
  style.id = 'pseudo2-pane-style';
  style.textContent = STYLE;
  document.head.append(style);
}

/**
 * Erstellt einen barrierefreien Trenner. Ein Ziehvorgang veraendert nur die
 * angrenzenden Bereiche; Pointercancel, Fokusverlust und Dispose raeumen auf.
 * Pfeiltasten verschieben 16px, mit Umschalt 64px. Home/End setzen die Grenzen.
 */
export function createPaneSeparator(options: PaneSeparatorOptions): {
  element: HTMLElement; refresh: () => void; dispose: () => void
} {
  installStyle();
  const element = document.createElement('div');
  element.className = 'pane-separator';
  element.tabIndex = 0;
  element.setAttribute('role', 'separator');
  element.setAttribute('aria-label', options.label);
  element.title = `${options.label}. Ziehen oder Pfeiltasten; Doppelklick: Standardgr\u00f6\u00dfe`;
  let finishDrag: (() => void) | undefined;

  const refresh = () => {
    const [min, max] = options.bounds();
    element.setAttribute('aria-orientation', options.orientation());
    element.setAttribute('aria-valuemin', String(Math.round(min)));
    element.setAttribute('aria-valuemax', String(Math.round(max)));
    element.setAttribute('aria-valuenow', String(Math.round(options.value())));
  };
  const change = (value: number) => {
    const [min, max] = options.bounds();
    options.change(Math.max(min, Math.min(max, value)));
    refresh();
  };
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    finishDrag?.();
    const orientation = options.orientation();
    const position = orientation === 'vertical' ? event.clientX : event.clientY;
    const initial = options.value();
    const oldCursor = document.body.style.cursor;
    element.classList.add('is-dragging');
    document.body.classList.add('pane-resizing');
    document.body.style.cursor = orientation === 'vertical' ? 'col-resize' : 'row-resize';
    element.focus({ preventScroll: true });
    const move = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      change(initial + (orientation === 'vertical' ? next.clientX : next.clientY) - position);
    };
    const finish = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      window.removeEventListener('blur', finish);
      element.classList.remove('is-dragging');
      document.body.classList.remove('pane-resizing');
      document.body.style.cursor = oldCursor;
      finishDrag = undefined;
      options.commit?.();
    };
    finishDrag = finish;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    window.addEventListener('blur', finish);
  };
  const key = (event: KeyboardEvent) => {
    const vertical = options.orientation() === 'vertical';
    const delta = event.shiftKey ? 64 : 16;
    const [min, max] = options.bounds();
    const value = event.key === 'Home' ? min : event.key === 'End' ? max
      : event.key === (vertical ? 'ArrowLeft' : 'ArrowUp') ? options.value() - delta
      : event.key === (vertical ? 'ArrowRight' : 'ArrowDown') ? options.value() + delta : undefined;
    if (value === undefined) return;
    event.preventDefault(); change(value); options.commit?.();
  };
  const reset = () => { options.reset?.(); refresh(); options.commit?.(); };
  element.addEventListener('pointerdown', down);
  element.addEventListener('keydown', key);
  element.addEventListener('dblclick', reset);
  refresh();
  return { element, refresh, dispose() {
    finishDrag?.(); element.removeEventListener('pointerdown', down);
    element.removeEventListener('keydown', key); element.removeEventListener('dblclick', reset); element.remove();
  } };
}

/**
 * Teilt einen vorhandenen Arbeitsbereich in skalierbare Grid-Spalten. Unterhalb
 * von stackAt werden dieselben Trenner zu horizontalen Hoehentrennern. Gespeichert
 * werden Verhaeltnisse, damit das Layout auch auf anderen Bildschirmgroessen passt.
 * Zuklappbare Bereiche behalten eine schmale Rueckkehrleiste; ihre gespeicherten
 * Verhaeltnisse bleiben unveraendert. Trenner verbinden die naechsten offenen Bereiche.
 */
export function installPaneLayout(
  container: HTMLElement, panes: HTMLElement[], options: {
    storageKey: string; ratios: number[]; minSizes: number[]; stackAt?: number; onResize?: () => void;
    collapsible?: { index: number; id: string; label: string }[]; fullscreenEditor?: HTMLElement;
    fullscreenOutput?: { source: HTMLElement; read?: () => string }
  }
): () => void {
  installStyle();
  let ratios = [...options.ratios];
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(options.storageKey) ?? 'null');
    if (Array.isArray(stored) && stored.length === panes.length && stored.every(value => typeof value === 'number' && Number.isFinite(value) && value > 0)) {
      const total = stored.reduce((sum, value) => sum + value, 0);
      ratios = stored.map(value => value / total);
    }
  } catch { /* Ohne lokalen Speicher bleibt das Layout voll bedienbar. */ }
  const previousStyle = container.getAttribute('style');
  const previousPanes = panes.map(pane => ({ style: pane.getAttribute('style'), hidden: pane.hidden }));
  const collapsible = new Map(options.collapsible?.map(pane => [pane.index, pane]));
  const collapsed = new Set<number>();
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(`${options.storageKey}.collapsed`) ?? 'null');
    if (Array.isArray(stored)) for (const [index, pane] of collapsible) if (stored.includes(pane.id)) collapsed.add(index);
  } catch { /* Ohne gespeicherten Zustand bleiben alle Bereiche offen. */ }
  container.classList.add('pane-layout');
  const orientation = (): Orientation => window.innerWidth <= (options.stackAt ?? 850) ? 'horizontal' : 'vertical';
  const visible = () => panes.map((_, index) => index).filter(index => !collapsed.has(index));
  const nextVisible = (index: number) => visible().find(next => next > index);
  const weight = () => visible().reduce((sum, index) => sum + ratios[index], 0);
  const available = () => Math.max(1, (orientation() === 'vertical' ? container.clientWidth : container.clientHeight)
    - collapsed.size * 32 - (visible().length - 1) * 5);
  const minimum = (index: number) => Math.min(options.minSizes[index], available() / visible().length * .8);
  const handles: ReturnType<typeof createPaneSeparator>[] = [];
  const controls: { index: number; button: HTMLButtonElement; rail: HTMLButtonElement; dispose: () => void }[] = [];
  const persist = () => { try { localStorage.setItem(options.storageKey, JSON.stringify(ratios)); } catch { /* Optional. */ } };
  const apply = () => {
    const stacked = orientation() === 'horizontal';
    container.dataset.paneAxis = orientation();
    const tracks = ratios.flatMap((ratio, index) => {
      const track = collapsed.has(index) ? '32px' : `minmax(0,${ratio / weight()}fr)`;
      return index < panes.length - 1 ? [track, !collapsed.has(index) && nextVisible(index) !== undefined ? '5px' : '0px'] : [track];
    }).join(' ');
    container.style.gridTemplateColumns = stacked ? 'minmax(0,1fr)' : tracks;
    container.style.gridTemplateRows = stacked ? tracks : 'minmax(0,1fr)';
    const place = (element: HTMLElement, track: number) => {
      element.style.gridColumn = stacked ? '1' : String(track);
      element.style.gridRow = stacked ? String(track) : '1';
    };
    panes.forEach((pane, index) => { pane.hidden = collapsed.has(index); place(pane, index * 2 + 1); });
    controls.forEach(({ index, button, rail }) => {
      const open = !collapsed.has(index);
      button.setAttribute('aria-expanded', String(open)); rail.hidden = open; place(rail, index * 2 + 1);
    });
    handles.forEach((handle, index) => {
      handle.element.hidden = collapsed.has(index) || nextVisible(index) === undefined;
      place(handle.element, index * 2 + 2); handle.refresh();
    });
    options.onResize?.();
  };
  for (const [index, pane] of collapsible) {
    const element = panes[index];
    let header = element.querySelector<HTMLElement>(':scope > .pane-header');
    const created = !header;
    const tabs = element.querySelector<HTMLElement>(':scope > .result-tabs');
    if (!header) {
      header = document.createElement('div'); header.className = 'pane-heading';
      element.prepend(header);
      if (tabs) { header.classList.add('pane-tab-heading'); header.append(tabs); }
      else header.textContent = pane.label;
    }
    header.classList.add('pane-toggle-host');
    const button = paneButton(`${pane.label} zuklappen`, 0xeab6);
    button.classList.add('pane-control'); button.dataset.paneToggle = pane.id;
    button.firstElementChild!.classList.add('pane-toggle-icon');
    const rail = paneButton(`${pane.label} aufklappen`, 0xeab6);
    rail.classList.add('pane-restore'); rail.dataset.paneRestore = pane.id;
    rail.firstElementChild!.classList.add('pane-toggle-icon');
    const label = document.createElement('span'); label.className = 'pane-restore-label'; label.textContent = pane.label;
    rail.append(label); rail.setAttribute('aria-expanded', 'false');
    const toggle = () => {
      if (collapsed.has(index)) collapsed.delete(index); else collapsed.add(index);
      try { localStorage.setItem(`${options.storageKey}.collapsed`, JSON.stringify([...collapsed].map(index => collapsible.get(index)!.id))); } catch { /* Optional. */ }
      apply(); (collapsed.has(index) ? rail : button).focus({ preventScroll: true });
    };
    button.onclick = toggle; rail.onclick = toggle; header.append(button); container.append(rail);
    controls.push({ index, button, rail, dispose() {
      button.remove(); rail.remove(); header!.classList.remove('pane-toggle-host');
      if (created) { if (tabs) header!.before(tabs); header!.remove(); }
    } });
  }
  for (let index = 0; index < panes.length - 1; index++) {
    const handle = createPaneSeparator({
      label: `Gr\u00f6\u00dfe zwischen ${panes[index].getAttribute('aria-label') ?? 'Bereich ' + (index + 1)} und Bereich ${index + 2}`,
      orientation,
      value: () => ratios[index] / weight() * available(),
      bounds: () => {
        const next = nextVisible(index) ?? index;
        return [minimum(index), Math.max(minimum(index), (ratios[index] + ratios[next]) / weight() * available() - minimum(next))];
      },
      change(value) {
        const next = nextVisible(index);
        if (collapsed.has(index) || next === undefined) return;
        const pair = ratios[index] + ratios[next];
        ratios[index] = value / available() * weight(); ratios[next] = pair - ratios[index]; apply();
      },
      commit: persist,
      reset() { ratios = [...options.ratios]; apply(); }
    });
    handle.element.dataset.paneBoundary = String(index);
    panes[index].after(handle.element);
    handles.push(handle);
  }
  const observer = new ResizeObserver(apply);
  observer.observe(container);
  window.addEventListener('resize', apply);
  const disposeFullscreen = options.fullscreenEditor
    ? installEditorFullscreen(options.fullscreenEditor, apply, options.fullscreenOutput, options.storageKey) : undefined;
  apply();
  return () => {
    observer.disconnect(); window.removeEventListener('resize', apply); handles.forEach(handle => handle.dispose());
    disposeFullscreen?.(); controls.forEach(control => control.dispose());
    panes.forEach((pane, index) => {
      pane.hidden = previousPanes[index].hidden;
      const style = previousPanes[index].style;
      if (style === null) pane.removeAttribute('style'); else pane.setAttribute('style', style);
    });
    container.classList.remove('pane-layout'); delete container.dataset.paneAxis;
    if (previousStyle === null) container.removeAttribute('style'); else container.setAttribute('style', previousStyle);
  };
}

/** Erstellt einen beschrifteten Icon-Button mit dem bereits eingebetteten Codicon-Font. */
function paneButton(label: string, code: number): HTMLButtonElement {
  const button = document.createElement('button'); button.type = 'button';
  button.title = label; button.setAttribute('aria-label', label);
  const icon = document.createElement('span'); icon.className = 'pane-icon'; icon.setAttribute('aria-hidden', 'true');
  icon.textContent = String.fromCodePoint(code); button.append(icon);
  return button;
}

/**
 * Maximiert den Editor ohne Aenderung der Bereichsgroessen oder Explorerpraeferenzen.
 * Nutzt Browser-Vollbild, wenn freigegeben, sonst denselben Modus im Browserfenster.
 * Escape und der Rueckkehr-Button stellen Layout und Fokus wieder her.
 * @param editor Vorhandener Editorbereich samt Dateireitern und Quelltext.
 * @param resize Aktualisiert nach jedem Moduswechsel auch Monacos Renderflaeche.
 */
function installEditorFullscreen(editor: HTMLElement, resize: () => void,
  output?: { source: HTMLElement; read?: () => string }, storageKey = 'pseudo2.panes'): () => void {
  const header = editor.querySelector<HTMLElement>('.pane-header')!;
  // Das Dokument als Vollbildziel laesst auch Monaco-Popups und Dateidialoge sichtbar.
  const screen = document.documentElement;
  const button = paneButton('Editor im Vollbild', 0xeb4c);
  button.classList.add('pane-control'); button.dataset.editorFullscreen = '';
  header.classList.add('pane-fullscreen-host'); header.append(button);
  let active = false, native = false, disposed = false;
  let updateOutput = () => {};
  let disposeOutput = () => {};
  if (output) {
    const preference = `${storageKey}.fullscreen-output`;
    let enabled = false;
    try { enabled = localStorage.getItem(preference) === 'true'; } catch { /* Optional. */ }
    const content = editor.querySelector<HTMLElement>('.project-editor-content') ?? editor;
    const panel = document.createElement('section'); panel.className = 'pane-fullscreen-output';
    panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Ausführungsausgabe'); panel.hidden = true;
    const heading = document.createElement('div'); heading.className = 'pane-heading pane-toggle-host'; heading.textContent = 'Ausgabe';
    const close = paneButton('Ausgabe im Vollbild ausblenden', 0xeab6); close.classList.add('pane-control');
    const text = document.createElement('pre'); text.tabIndex = 0; text.setAttribute('aria-live', 'polite');
    heading.append(close); panel.append(heading, text); content.append(panel);
    const outputButton = paneButton('Ausgabe im Editor-Vollbild', 0xeb9d);
    outputButton.classList.add('pane-control', 'pane-fullscreen-output-toggle'); outputButton.dataset.fullscreenOutputToggle = '';
    header.classList.add('has-fullscreen-output'); header.append(outputButton);
    const copyOutput = () => {
      const bottom = text.scrollTop + text.clientHeight >= text.scrollHeight - 24;
      const value = output.read?.() ?? output.source.textContent ?? '';
      if (text.textContent !== value) text.textContent = value;
      if (bottom) text.scrollTop = text.scrollHeight;
    };
    const observer = new MutationObserver(copyOutput);
    const separator = createPaneSeparator({
      label: 'Höhe der Vollbildausgabe', orientation: () => 'horizontal',
      value: () => editor.clientHeight - panel.getBoundingClientRect().height,
      bounds: () => [editor.clientHeight - Math.max(80, editor.clientHeight * .6), editor.clientHeight - 80],
      change: position => { panel.style.flexBasis = `${editor.clientHeight - position}px`; resize(); },
      reset: () => { panel.style.flexBasis = ''; resize(); }
    });
    panel.before(separator.element);
    // Der Ausgabebereich bleibt unabhängig von Tabs und Layout des normalen Ergebnisfensters.
    updateOutput = () => {
      const visible = active && enabled;
      panel.hidden = separator.element.hidden = !visible;
      outputButton.setAttribute('aria-pressed', String(enabled));
      observer.disconnect();
      if (visible) { copyOutput(); observer.observe(output.source, { childList: true, characterData: true, subtree: true }); separator.refresh(); }
    };
    const toggleOutput = () => {
      enabled = !enabled;
      try { localStorage.setItem(preference, String(enabled)); } catch { /* Optional. */ }
      updateOutput(); resize();
    };
    outputButton.onclick = toggleOutput;
    close.onclick = () => { toggleOutput(); outputButton.focus({ preventScroll: true }); };
    disposeOutput = () => { observer.disconnect(); separator.dispose(); panel.remove(); outputButton.remove(); header.classList.remove('has-fullscreen-output'); };
  }
  let previousFocus: Element | null;
  const update = (full: boolean) => {
    active = full; editor.classList.toggle('pane-editor-fullscreen', full);
    document.body.classList.toggle('pane-editor-fullscreen-open', full);
    button.setAttribute('aria-pressed', String(full));
    const label = full ? 'Editor-Vollbild beenden' : 'Editor im Vollbild';
    button.setAttribute('aria-label', label); button.title = full ? `${label} (Escape)` : label;
    button.firstElementChild!.textContent = String.fromCodePoint(full ? 0xeb4d : 0xeb4c);
    updateOutput();
    if (!full && previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    resize();
  };
  const toggle = async () => {
    if (button.disabled || disposed) return;
    button.disabled = true;
    try {
      if (active) {
        if (document.fullscreenElement === screen) await document.exitFullscreen();
        else update(false);
      } else {
        previousFocus = document.activeElement; update(true);
        try { await screen.requestFullscreen?.(); } catch { /* Eingebettete Seiten duerfen im Fenster maximieren. */ }
        if (disposed && document.fullscreenElement === screen) await document.exitFullscreen();
      }
    } catch { /* Bei verweigertem Verlassen bleibt Escape des Browsers verfuegbar. */ }
    finally { button.disabled = false; }
  };
  const change = () => {
    if (document.fullscreenElement === screen) { native = true; update(true); }
    else if (native) { native = false; update(false); }
  };
  const key = (event: KeyboardEvent) => {
    if (active && !document.fullscreenElement && event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) {
      event.preventDefault(); void toggle();
    }
  };
  button.onclick = () => { void toggle(); };
  document.addEventListener('fullscreenchange', change); document.addEventListener('keydown', key);
  update(false);
  return () => {
    disposed = true; document.removeEventListener('fullscreenchange', change); document.removeEventListener('keydown', key);
    if (document.fullscreenElement === screen) void document.exitFullscreen().catch(() => {});
    update(false); disposeOutput(); button.remove(); header.classList.remove('pane-fullscreen-host');
  };
}

/** Erlaubt auch innerhalb der JS-/C-Ausgabe das Anpassen einzelner Abschnittshoehen. */
export function installSectionResizers(container: HTMLElement, key: string): () => void {
  const sections = [...container.querySelectorAll<HTMLElement>(':scope > .output-section')];
  const handles = sections.map((section, index) => {
    section.classList.add('pane-section-resizable');
    const storageKey = `${key}.${index}`;
    let restore = 0;
    try { restore = Number(localStorage.getItem(storageKey)); } catch { /* Optional. */ }
    if (Number.isFinite(restore) && restore >= 40 && restore <= 1500) {
      section.style.height = `${restore}px`; section.dataset.paneSized = '';
    }
    const handle = createPaneSeparator({
      label: `H\u00f6he ${section.querySelector('summary,.pane-header')?.textContent?.trim() ?? 'Ausgabefenster'}`,
      orientation: () => 'horizontal', value: () => section.getBoundingClientRect().height,
      bounds: () => [40, Math.max(1500, container.clientHeight)],
      change: value => { section.style.height = `${value}px`; section.dataset.paneSized = ''; },
      commit() { try { localStorage.setItem(storageKey, String(section.getBoundingClientRect().height)); } catch { /* Optional. */ } },
      reset: () => { section.style.removeProperty('height'); delete section.dataset.paneSized; expandedHeight = ''; }
    });
    handle.element.classList.add('pane-section-handle');
    section.after(handle.element);
    const details = section instanceof HTMLDetailsElement ? section : section.querySelector<HTMLDetailsElement>(':scope > details');
    let expandedHeight = section.style.height;
    const update = () => {
      const closed = !!details && !details.open;
      handle.element.hidden = section.hidden || closed;
      if (closed && section.style.height) { expandedHeight = section.style.height; section.style.height = ''; }
      else if (!closed && !section.style.height && expandedHeight) section.style.height = expandedHeight;
    };
    const observer = new MutationObserver(update);
    observer.observe(section, { attributes: true, attributeFilter: ['hidden'] });
    section.addEventListener('toggle', update, true); update();
    return { handle, section, update, observer };
  });
  return () => handles.forEach(({ handle, section, update, observer }) => { observer.disconnect(); section.removeEventListener('toggle', update, true); handle.dispose(); section.classList.remove('pane-section-resizable'); });
}

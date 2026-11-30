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
.pane-separator{position:relative;z-index:8;flex:none;touch-action:none;outline:none;background:#2b2b2b;box-sizing:border-box}
.pane-separator[aria-orientation=vertical]{width:5px;min-width:5px;cursor:col-resize}
.pane-separator[aria-orientation=horizontal]{height:5px;min-height:5px;cursor:row-resize}
.pane-separator::after{position:absolute;inset:0;content:'';transition:background .1s}
.pane-separator:hover::after,.pane-separator:focus-visible::after,.pane-separator.is-dragging::after{background:#0078d4}
.pane-separator[hidden]{display:none}
.pane-resizing,.pane-resizing *{user-select:none!important;cursor:inherit!important}
.pane-layout{display:grid!important;min-width:0;min-height:0;overflow:hidden!important;gap:0!important}
.pane-layout>.pane-separator{width:auto;height:auto;align-self:stretch}
.pane-layout>.editor-pane,.pane-layout>.result-pane,.pane-layout>.output-pane,.pane-layout>.variables-pane{min-width:0;min-height:0;max-height:none}
.pane-layout[data-pane-axis=horizontal]{height:max(850px,130dvh);min-height:850px;flex:none}
.pane-layout[data-pane-axis=horizontal] #monaco-editor-root{height:auto;min-height:0}
.pane-section-resizable{flex-shrink:0;min-height:32px;overflow:auto;box-sizing:border-box}
.pane-section-resizable[data-pane-sized]>pre,.pane-section-resizable[data-pane-sized]>details>pre{max-height:none}
.pane-section-handle{margin:-6px 0;min-height:5px}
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
  element.title = `${options.label}. Ziehen oder Pfeiltasten; Doppelklick: Standardgroesse`;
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
 */
export function installPaneLayout(
  container: HTMLElement, panes: HTMLElement[], options: {
    storageKey: string; ratios: number[]; minSizes: number[]; stackAt?: number; onResize?: () => void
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
  container.classList.add('pane-layout');
  const orientation = (): Orientation => window.innerWidth <= (options.stackAt ?? 850) ? 'horizontal' : 'vertical';
  const available = () => Math.max(1, (orientation() === 'vertical' ? container.clientWidth : container.clientHeight) - (panes.length - 1) * 5);
  const minimum = (index: number) => Math.min(options.minSizes[index], available() / panes.length * .8);
  const handles: ReturnType<typeof createPaneSeparator>[] = [];
  const persist = () => { try { localStorage.setItem(options.storageKey, JSON.stringify(ratios)); } catch { /* Optional. */ } };
  const apply = () => {
    const stacked = orientation() === 'horizontal';
    container.dataset.paneAxis = orientation();
    const tracks = ratios.flatMap((ratio, index) => index < panes.length - 1 ? [`minmax(0,${ratio}fr)`, '5px'] : [`minmax(0,${ratio}fr)`]).join(' ');
    container.style.gridTemplateColumns = stacked ? 'minmax(0,1fr)' : tracks;
    container.style.gridTemplateRows = stacked ? tracks : 'minmax(0,1fr)';
    handles.forEach(handle => handle.refresh());
    options.onResize?.();
  };
  for (let index = 0; index < panes.length - 1; index++) {
    const handle = createPaneSeparator({
      label: `Groesse zwischen ${panes[index].getAttribute('aria-label') ?? 'Bereich ' + (index + 1)} und Bereich ${index + 2}`,
      orientation,
      value: () => ratios[index] * available(),
      bounds: () => [minimum(index), Math.max(minimum(index), (ratios[index] + ratios[index + 1]) * available() - minimum(index + 1))],
      change(value) {
        const pair = ratios[index] + ratios[index + 1];
        ratios[index] = value / available(); ratios[index + 1] = pair - ratios[index]; apply();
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
  apply();
  return () => {
    observer.disconnect(); window.removeEventListener('resize', apply); handles.forEach(handle => handle.dispose());
    container.classList.remove('pane-layout'); delete container.dataset.paneAxis;
    if (previousStyle === null) container.removeAttribute('style'); else container.setAttribute('style', previousStyle);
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
      label: `Hoehe ${section.querySelector('summary,.pane-header')?.textContent?.trim() ?? 'Ausgabefenster'}`,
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

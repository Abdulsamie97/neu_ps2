/** Zeilenbearbeitung und lokale Suche für den eingebetteten Textarea-Editor. */
import { getLineCommentEdits } from '../pseudo2-line-comments.js';
import type { EditorEditCommand } from './editor-shortcuts.js';

export interface TextareaEdit { start: number; end: number; text: string; anchor: number; head: number }

/** Berechnet Änderungen ohne DOM, damit Zeilengrenzen und Auswahl unabhängig testbar bleiben. */
export function textareaEdit(source: string, start: number, end: number, command: EditorEditCommand): TextareaEdit | undefined {
  const a = start === 0 ? 0 : source.lastIndexOf('\n', start - 1) + 1;
  const last = end > start && source[end - 1] === '\n' ? end - 1 : end;
  const newline = source.indexOf('\n', last), b = newline < 0 ? source.length : newline;
  const block = source.slice(a, b);
  const result = (from: number, to: number, text: string, anchor: number, head = anchor): TextareaEdit => ({ start: from, end: to, text, anchor, head });
  if (command === 'lineAbove' || command === 'lineBelow') {
    const indent = /^[ \t]*/.exec(source.slice(a))![0];
    return command === 'lineAbove' ? result(a, a, `${indent}\n`, a + indent.length)
      : result(b, b, `\n${indent}`, b + indent.length + 1);
  }
  if (command === 'moveLineUp') {
    if (!a) return;
    const previous = source.lastIndexOf('\n', a - 2) + 1;
    return result(previous, b, `${block}\n${source.slice(previous, a - 1)}`, start - (a - previous), end - (a - previous));
  }
  if (command === 'moveLineDown') {
    if (b === source.length) return;
    const nextBreak = source.indexOf('\n', b + 1), nextEnd = nextBreak < 0 ? source.length : nextBreak;
    const next = source.slice(b + 1, nextEnd), delta = next.length + 1;
    return result(a, nextEnd, `${next}\n${block}`, start + delta, end + delta);
  }
  if (command === 'copyLineUp') return result(a, a, `${block}\n`, start, end);
  if (command === 'copyLineDown') return result(b, b, `\n${block}`, start + block.length + 1, end + block.length + 1);
  if (command === 'deleteLine') {
    const from = b === source.length && a ? a - 1 : a, to = b < source.length ? b + 1 : b;
    return result(from, to, '', Math.min(a, source.length - (to - from)));
  }
  if (command === 'blockComment') {
    const selected = source.slice(start, end);
    if (selected.startsWith('/*') && selected.endsWith('*/')) return result(start, end, selected.slice(2, -2), start, end - 4);
    if (source.slice(start - 2, start) === '/*' && source.slice(end, end + 2) === '*/') return result(start - 2, end + 2, selected, start - 2, end - 2);
    if (selected.includes('*/')) return;
    return result(start, end, `/*${selected}*/`, start + 2, end + 2);
  }
  const edits: { start: number; end: number; text: string }[] = [];
  if (command === 'trimWhitespace') {
    for (const match of source.matchAll(/[ \t]+(?=\n|$)/g)) edits.push({ start: match.index, end: match.index + match[0].length, text: '' });
  } else if (command === 'indentLine' || command === 'outdentLine') {
    let offset = a;
    for (const line of block.split('\n')) {
      const removed = command === 'outdentLine' ? /^(?:\t| {1,4})/.exec(line)?.[0].length ?? 0 : 0;
      if (command === 'indentLine' || removed) edits.push({ start: offset, end: offset + removed, text: command === 'indentLine' ? '    ' : '' });
      offset += line.length + 1;
    }
  } else if (['addComment', 'removeComment', 'toggleComment'].includes(command)) {
    const lines = source.split('\n'), offsets = [0];
    for (const line of lines) offsets.push(offsets.at(-1)! + line.length + 1);
    const position = (offset: number) => {
      const line = source.slice(0, offset).split('\n').length - 1;
      return { line, character: offset - offsets[line] };
    };
    const mode = command === 'addComment' ? 'add' : command === 'removeComment' ? 'remove' : 'toggle';
    for (const { range, newText } of getLineCommentEdits([{ start: position(start), end: position(end) }], line => lines[line], mode)) {
      edits.push({ start: offsets[range.start.line] + range.start.character, end: offsets[range.end.line] + range.end.character, text: newText });
    }
  }
  if (!edits.length) return;
  let updated = source;
  for (const edit of [...edits].reverse()) updated = updated.slice(0, edit.start) + edit.text + updated.slice(edit.end);
  const after = (offset: number) => offset + edits.reduce((delta, edit) => offset < edit.start ? delta
    : delta + edit.text.length - Math.min(offset - edit.start, edit.end - edit.start), 0);
  const from = edits[0].start, to = edits.at(-1)!.end;
  return result(from, to, updated.slice(from, to + updated.length - source.length), after(start), after(end));
}

/** Nutzt eine native Undo-Gruppe und meldet jede Änderung genau einmal an den Editor. */
function applyEdit(editor: HTMLTextAreaElement, edit: TextareaEdit): void {
  const top = editor.scrollTop, left = editor.scrollLeft;
  let input = false;
  const changed = () => { input = true; };
  editor.focus(); editor.setSelectionRange(edit.start, edit.end); editor.addEventListener('input', changed);
  try {
    if (!document.execCommand(edit.text ? 'insertText' : 'delete', false, edit.text)) editor.setRangeText(edit.text, edit.start, edit.end);
  } finally { editor.removeEventListener('input', changed); }
  editor.setSelectionRange(edit.anchor, edit.head);
  editor.scrollTop = top; editor.scrollLeft = left;
  if (!input) editor.dispatchEvent(new Event('input', { bubbles: true }));
}

const findPanels = new WeakMap<HTMLTextAreaElement, {
  open: (replace: boolean) => void; next: (backwards: boolean) => void; refresh: () => void
}>();

/** Erneuert offene Suchmarkierungen auch nach einem Dateiwechsel oder einer Validierung. */
export function refreshTextareaSearch(editor: HTMLTextAreaElement): void {
  findPanels.get(editor)?.refresh();
}

function findPanel(editor: HTMLTextAreaElement) {
  const existing = findPanels.get(editor); if (existing) return existing;
  const panel = document.createElement('form'); panel.className = 'textarea-find'; panel.hidden = true;
  panel.setAttribute('role', 'search'); panel.setAttribute('aria-label', 'Im Code suchen');
  const container = editor.parentElement!;
  container.style.setProperty('--textarea-find-base-top', getComputedStyle(editor).paddingTop);
  // Eine eigene Textebene hält Treffer sichtbar, während das Suchfeld den Fokus hat.
  const highlights = document.createElement('pre'); highlights.className = 'textarea-find-highlights'; highlights.hidden = true;
  highlights.setAttribute('aria-hidden', 'true');
  const query = document.createElement('input'); query.type = 'search'; query.setAttribute('aria-label', 'Suchen');
  const replacement = document.createElement('input'); replacement.setAttribute('aria-label', 'Ersetzen durch'); replacement.hidden = true;
  const info = document.createElement('span'); info.setAttribute('role', 'status');
  const button = (label: string, text: string, action: () => void) => {
    const element = document.createElement('button'); element.type = 'button'; element.textContent = text;
    element.title = label; element.setAttribute('aria-label', label); element.onclick = action; panel.append(element); return element;
  };
  const matches = () => {
    if (!query.value) return [];
    const pattern = query.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return [...editor.value.matchAll(new RegExp(pattern, 'gi'))];
  };
  const syncHighlights = () => {
    if (!panel.hidden) {
      container.classList.add('textarea-find-open');
      container.style.setProperty('--textarea-find-height', `${panel.offsetHeight + 8}px`);
    }
    if (highlights.hidden) return;
    const style = getComputedStyle(editor);
    Object.assign(highlights.style, {
      left: `${editor.offsetLeft + editor.clientLeft}px`, top: `${editor.offsetTop + editor.clientTop}px`,
      width: `${editor.clientWidth}px`, height: `${editor.clientHeight}px`,
      fontFamily: style.fontFamily, fontSize: style.fontSize,
      // Gleiche einheitenlose Zeilenhöhe vermeidet Rundungsfehler über viele Zeilen.
      lineHeight: style.lineHeight === 'normal' ? 'normal' : String(parseFloat(style.lineHeight) / parseFloat(style.fontSize)),
      fontWeight: style.fontWeight, fontStyle: style.fontStyle,
      fontVariantLigatures: style.fontVariantLigatures, fontFeatureSettings: style.fontFeatureSettings,
      letterSpacing: style.letterSpacing, tabSize: style.tabSize, padding: style.padding, whiteSpace: style.whiteSpace
    });
    highlights.scrollTop = editor.scrollTop; highlights.scrollLeft = editor.scrollLeft;
  };
  const render = (found: RegExpExecArray[], current: number) => {
    const content = document.createDocumentFragment(); let end = 0;
    for (const [index, match] of found.entries()) {
      content.append(editor.value.slice(end, match.index));
      const marker = document.createElement('mark'); marker.textContent = match[0];
      marker.className = index === current ? 'textarea-find-current' : '';
      content.append(marker); end = match.index + match[0].length;
    }
    content.append(editor.value.slice(end) + (editor.value.endsWith('\n') ? ' ' : ''));
    highlights.replaceChildren(content); highlights.hidden = panel.hidden || !found.length;
    syncHighlights();
    info.textContent = !query.value ? '' : !found.length ? 'Keine Treffer'
      : current < 0 ? `${found.length} Treffer` : `${current + 1} von ${found.length}`;
  };
  const select = (found: RegExpExecArray[], index: number) => {
    const match = found[index];
    editor.setSelectionRange(match.index, match.index + match[0].length);
    render(found, index);
    const marker = highlights.querySelector('.textarea-find-current')!;
    let rect = marker.getBoundingClientRect();
    const viewport = highlights.getBoundingClientRect();
    const style = getComputedStyle(editor), lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.55;
    const left = viewport.left + parseFloat(style.paddingLeft);
    if (rect.left < left) editor.scrollLeft += rect.left - left - 80;
    else if (rect.right > viewport.right) editor.scrollLeft += rect.right - viewport.right + 20;
    syncHighlights(); rect = marker.getBoundingClientRect();
    const toolbar = panel.getBoundingClientRect();
    const top = rect.right > toolbar.left && rect.left < toolbar.right ? Math.max(viewport.top, toolbar.bottom + 8) : viewport.top + 8;
    if (rect.top < top) editor.scrollTop += rect.top - top - lineHeight;
    else if (rect.bottom > viewport.bottom) editor.scrollTop += rect.bottom - viewport.bottom + lineHeight * 2;
    syncHighlights();
    editor.dispatchEvent(new Event('scroll'));
  };
  const refresh = (reveal = false) => {
    if (panel.hidden) return;
    const found = matches();
    let current = found.findIndex(match => match.index === editor.selectionStart && match.index + match[0].length === editor.selectionEnd);
    if (reveal && found.length) {
      if (current < 0) { current = found.findIndex(match => match.index >= editor.selectionStart); if (current < 0) current = 0; }
      select(found, current);
    } else render(found, current);
  };
  const next = (backwards: boolean) => {
    panel.hidden = false;
    const found = matches(); if (!found.length) { render(found, -1); return; }
    const candidates = found.filter(match => backwards ? match.index < editor.selectionStart : match.index >= editor.selectionEnd);
    const match = (backwards ? candidates.at(-1) ?? found.at(-1) : candidates[0] ?? found[0])!;
    select(found, found.indexOf(match));
  };
  panel.append(query, replacement, info);
  button('Vorheriger Treffer', '↑', () => next(true)); button('Nächster Treffer', '↓', () => next(false));
  const replace = button('Treffer ersetzen', 'Ersetzen', () => {
    const found = matches().find(match => match.index === editor.selectionStart && match.index + match[0].length === editor.selectionEnd);
    if (!found) { next(false); return; }
    const start = editor.selectionStart;
    applyEdit(editor, { start, end: editor.selectionEnd, text: replacement.value, anchor: start + replacement.value.length, head: start + replacement.value.length });
    next(false); replacement.focus();
  });
  const all = button('Alle Treffer ersetzen', 'Alle', () => {
    const found = matches(); if (!found.length) return;
    let text = editor.value;
    for (const match of found.reverse()) text = text.slice(0, match.index) + replacement.value + text.slice(match.index + match[0].length);
    applyEdit(editor, { start: 0, end: editor.value.length, text, anchor: 0, head: 0 });
    info.textContent = `${found.length} ersetzt`; replacement.focus();
  });
  const close = () => {
    panel.hidden = true; highlights.hidden = true; container.classList.remove('textarea-find-open');
    editor.focus(); editor.dispatchEvent(new Event('scroll'));
  };
  button('Suche schließen', '×', close);
  const open = (showReplace: boolean) => {
    panel.hidden = false; replacement.hidden = replace.hidden = all.hidden = !showReplace;
    const selection = editor.value.slice(editor.selectionStart, editor.selectionEnd);
    if (selection && !selection.includes('\n')) query.value = selection;
    query.focus(); query.select(); refresh(true);
  };
  query.oninput = () => refresh(true);
  panel.onsubmit = event => { event.preventDefault(); next(false); };
  panel.onkeydown = event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    else if (event.key === 'Enter' || event.key === 'F3') { event.preventDefault(); next(event.shiftKey); }
  };
  container.append(highlights, panel);
  editor.addEventListener('scroll', syncHighlights);
  editor.addEventListener('input', () => refresh());
  const resize = new ResizeObserver(syncHighlights); resize.observe(editor); resize.observe(panel);
  if (!document.getElementById('pseudo2-textarea-find-style')) {
    const style = document.createElement('style'); style.id = 'pseudo2-textarea-find-style';
    style.textContent = `.textarea-find{position:absolute;z-index:10;inset:4px 10px auto auto;display:flex;flex-wrap:wrap;gap:4px;align-items:center;width:min(470px,calc(100% - 24px));padding:8px;background:var(--ps2-editor);color:var(--ps2-text);border:1px solid var(--ps2-border);box-shadow:0 3px 8px #0004;font:12px Arial,sans-serif}.textarea-find[hidden],.textarea-find [hidden]{display:none}.textarea-find input{flex:1 1 130px;min-width:0;width:130px;padding:4px;background:var(--ps2-input);color:var(--ps2-text);border:1px solid var(--ps2-border)}.textarea-find button{min-height:26px;padding:0 6px}.textarea-find span{font-size:11px}`;
    style.textContent += `.textarea-find-highlights{position:absolute;z-index:0;box-sizing:border-box;margin:0;border:0;overflow:hidden;pointer-events:none;color:transparent;background:transparent}.textarea-find-highlights[hidden]{display:none}.textarea-find-highlights mark{color:transparent;background:#e6b42255}.textarea-find-highlights .textarea-find-current{background:#e6b42299;outline:2px solid #b77c00;outline-offset:-1px}`;
    style.textContent += `.textarea-find-open>.editor-layer,.textarea-find-open>#line-numbers{padding-top:calc(var(--textarea-find-base-top) + var(--textarea-find-height))}`;
    document.head.append(style);
  }
  const state = { open, next, refresh }; findPanels.set(editor, state); return state;
}

export function executeTextareaCommand(editor: HTMLTextAreaElement, command: EditorEditCommand): void {
  if (command === 'find' || command === 'replace') { findPanel(editor).open(command === 'replace'); return; }
  if (command === 'findNext' || command === 'findPrevious') { findPanel(editor).next(command === 'findPrevious'); return; }
  if (command === 'matchingBracket') {
    const pairs = new Map<number, number>(), stack: { char: string; index: number }[] = [];
    const source = editor.value;
    const openingFor: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
    let quote = '', lineComment = false, blockComment = false;
    for (let index = 0; index < source.length; index++) {
      const char = source[index], next = source[index + 1];
      if (lineComment) { if (char === '\n') lineComment = false; continue; }
      if (blockComment) { if (char === '*' && next === '/') { blockComment = false; index++; } continue; }
      if (quote) { if (char === '\\') index++; else if (char === quote) quote = ''; continue; }
      if (char === '/' && next === '/') { lineComment = true; index++; continue; }
      if (char === '/' && next === '*') { blockComment = true; index++; continue; }
      if (char === '"' || char === "'") { quote = char; continue; }
      if ('([{'.includes(char)) stack.push({ char, index });
      else if (openingFor[char] && stack.at(-1)?.char === openingFor[char]) {
        const opening = stack.pop()!; pairs.set(opening.index, index); pairs.set(index, opening.index);
      }
    }
    const offset = pairs.get(editor.selectionStart) ?? pairs.get(editor.selectionStart - 1);
    if (offset !== undefined) editor.setSelectionRange(offset, offset);
    return;
  }
  if (editor.readOnly || editor.disabled) return;
  const edit = textareaEdit(editor.value, editor.selectionStart, editor.selectionEnd, command);
  if (edit) applyEdit(editor, edit);
}

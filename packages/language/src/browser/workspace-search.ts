/** Textsuche und atomare Ersetzungen im virtuellen Workspace. */
import { parseWorkspace, type Pseudo2WorkspaceData } from '../workspace/pseudo2-workspace.js';

export interface SearchOptions { text: string; caseSensitive?: boolean; wholeWord?: boolean; regexp?: boolean }
export interface SearchMatch { path: string; from: number; to: number; line: number; column: number; preview: string; replacement: string }
const word = (char: string | undefined) => !!char && /[\p{L}\p{N}_]/u.test(char);

export function searchWorkspace(files: Readonly<Record<string, string>>, options: SearchOptions, replacement = '', limit = 5000): SearchMatch[] {
  if (!options.text) return [];
  let pattern: RegExp;
  try { pattern = new RegExp(options.regexp ? options.text : options.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), options.caseSensitive ? 'gmu' : 'gimu'); }
  catch { throw new Error('Der reguläre Ausdruck ist ungültig.'); }
  const found: SearchMatch[] = [];
  for (const [path, source] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b))) {
    let line = 1, lineStart = 0;
    for (const match of source.matchAll(pattern)) {
      const from = match.index, to = from + match[0].length;
      if (options.wholeWord && (word(source[from - 1]) || word(source[to]))) continue;
      while (true) { const next = source.indexOf('\n', lineStart); if (next < 0 || next >= from) break; lineStart = next + 1; line++; }
      const end = source.indexOf('\n', from);
      const expanded = !options.regexp ? replacement : replacement.replace(/\$\$|\$&|\$([1-9][0-9]?)/g, (token, group) =>
        token === '$$' ? '$' : token === '$&' ? match[0] : match[Number(group)] ?? token);
      found.push({ path, from, to, line, column: from - lineStart + 1, preview: source.slice(lineStart, end < 0 ? source.length : end), replacement: expanded });
      if (found.length > limit) throw new Error(`Mehr als ${limit} Treffer. Bitte die Suche genauer eingrenzen.`);
    }
  }
  return found;
}

/** Alle Änderungen werden vor der ersten Zustandsänderung gegen den Suchstand geprüft. */
export function replaceWorkspaceMatches(current: Pseudo2WorkspaceData, expected: Readonly<Record<string, string>>, matches: readonly SearchMatch[]): Pseudo2WorkspaceData {
  const next = parseWorkspace(current);
  for (const path of new Set(matches.map(match => match.path))) {
    if (current.files[path] !== expected[path]) throw new Error('Dateien wurden inzwischen geändert. Bitte die Suche erneut ausführen.');
    let source = current.files[path];
    for (const match of matches.filter(match => match.path === path).sort((a, b) => b.from - a.from)) source = source.slice(0, match.from) + match.replacement + source.slice(match.to);
    next.files[path] = source;
  }
  return parseWorkspace(next);
}

/**
 * @file pseudo2-workspace.ts
 * @brief Verwaltet virtuelle Projekte und bildet gemeinsame Quellzeilen auf Dateien ab.
 * @author Abdul
 */

/** Portables Dateiformat; Quelltexte enthalten ausschliesslich Pseudo2. */
export interface Pseudo2WorkspaceData {
  format: 'pseudo2-workspace';
  version: 1;
  files: Record<string, string>;
  folders: string[];
  /** Aktives Dokument; im vollstaendig leeren Workspace ein leerer String. */
  activeFile: string;
  /** Datei fuer die stabile Quellreihenfolge; ohne Dateien ebenfalls leer. */
  entryFile: string;
}

/** Originalposition einer Zeile im gemeinsamen Programm. */
export interface WorkspaceLocation { path: string; line: number }

/** Pfadwechsel einer Datei; Editoradapter fuehren Reiter und Haltepunkte damit nach. */
export interface WorkspaceFileMove { type: 'move'; from: string; to: string }

/** Dateioperation fuer die gemeinsame Nachfuehrung von Editor- und Explorerzustand. */
export type WorkspaceFileChange = WorkspaceFileMove | { type: 'delete'; path: string };

/** Abschnitt einer Datei in der gemeinsamen Uebersetzungseinheit. */
export interface WorkspaceSourceFile {
  path: string;
  source: string;
  offset: number;
  startLine: number;
  lineCount: number;
}

/** Grenzen verhindern versehentliche Pfadtraversierung und unbeschraenkte Importe. */
export const WORKSPACE_LIMITS = { files: 200, fileBytes: 2_000_000, totalBytes: 10_000_000 } as const;

/** Prueft relative Projektpfade, ohne gefaehrliche Segmente stillschweigend zu entfernen. */
export function workspacePath(value: string): string {
  const path = value.replace(/\\/g, '/');
  if (!path || path.length > 240 || path.startsWith('/') || /[:\x00-\x1f]/.test(path)
    || path.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error(`Ung\u00fcltiger relativer Projektpfad: ${value}`);
  }
  return path;
}

/**
 * Unveraenderlicher Quellstand fuer genau einen Analyse-/Generatorlauf.
 * Bibliotheken werden lexikographisch, die Startdatei zuletzt ausgefuehrt.
 * Die Einrueckung jeder Datei bleibt unangetastet; zwei Newlines trennen Dateien.
 */
export class WorkspaceSource {
  readonly files: WorkspaceSourceFile[] = [];
  readonly text: string;

  constructor(data: Pseudo2WorkspaceData) {
    let text = '';
    let line = 1;
    const paths = Object.keys(data.files).sort().filter(path => path !== data.entryFile);
    if (data.entryFile) paths.push(data.entryFile);
    for (const path of paths) {
      const source = data.files[path].replace(/\r\n?/g, '\n');
      this.files.push({ path, source, offset: text.length, startLine: line, lineCount: source.split('\n').length });
      text += source + '\n\n';
      line += source.split('\n').length + 1;
    }
    this.text = text;
  }

  /** Uebersetzt eine Compiler-/Debuggerzeile in den urspruenglichen Dateipfad. */
  location(line: number): WorkspaceLocation {
    const file = [...this.files].reverse().find(candidate => candidate.startLine <= line) ?? this.files[0];
    if (!file) return { path: '', line: 1 };
    return { path: file.path, line: Math.max(1, Math.min(file.lineCount, line - file.startLine + 1)) };
  }

  /** Bildet eine lokale Zeile fuer Haltepunkte oder Cursorpositionen auf das Programm ab. */
  programLine(path: string, line: number): number {
    const file = this.files.find(candidate => candidate.path === path);
    if (!file) throw new Error(`Datei nicht im Programm: ${path}`);
    return file.startLine + line - 1;
  }

  /** Bildet einen lokalen Zeichenoffset auf den gemeinsamen Langium-Text ab. */
  programOffset(path: string, offset: number): number {
    const file = this.files.find(candidate => candidate.path === path);
    if (!file) throw new Error(`Datei nicht im Programm: ${path}`);
    return file.offset + offset;
  }

  /** Formatiert echte Quelldateien statt interner zusammengefuegter Zeilennummern. */
  label(line: number): string {
    const location = this.location(line);
    return `${location.path}:${location.line}`;
  }
}

/**
 * Validiert importierte JSON-Daten vollstaendig vor jeder Zustandsaenderung.
 * Unbekannte Formatversionen und kollidierende Datei-/Ordnerpfade werden abgelehnt.
 */
export function parseWorkspace(value: unknown): Pseudo2WorkspaceData {
  if (!value || typeof value !== 'object') throw new Error('Kein Pseudo2-Workspace.');
  const data = value as Partial<Pseudo2WorkspaceData>;
  if (data.format !== 'pseudo2-workspace' || data.version !== 1 || !data.files || typeof data.files !== 'object'
    || Array.isArray(data.files) || !Array.isArray(data.folders)
    || typeof data.activeFile !== 'string' || typeof data.entryFile !== 'string') {
    throw new Error('Workspace erwartet format, version 1, files, folders, activeFile und entryFile.');
  }
  const entries = Object.entries(data.files);
  if (entries.length > WORKSPACE_LIMITS.files) throw new Error('Ein Workspace darf h\u00f6chstens 200 Dateien enthalten.');
  const files: Record<string, string> = Object.create(null);
  const folders = new Set<string>();
  let total = 0;
  for (const [name, source] of entries) {
    const path = workspacePath(name);
    if (Object.hasOwn(files, path)) throw new Error(`Doppelter Dateipfad: ${path}`);
    if (!path.endsWith('.pseudo2') || typeof source !== 'string') throw new Error(`Erwartet Pseudo2-Quelltext: ${path}`);
    const bytes = new TextEncoder().encode(source).length;
    total += bytes;
    if (bytes > WORKSPACE_LIMITS.fileBytes || total > WORKSPACE_LIMITS.totalBytes) throw new Error('Workspace \u00fcberschreitet die Importgr\u00f6\u00dfe (2 MB je Datei, 10 MB insgesamt).');
    files[path] = source;
    const parts = path.split('/');
    for (let index = 1; index < parts.length; index++) folders.add(parts.slice(0, index).join('/'));
  }
  for (const folder of data.folders) {
    if (typeof folder !== 'string') throw new Error('Ordnerpfade m\u00fcssen Strings sein.');
    const path = workspacePath(folder);
    const parts = path.split('/');
    for (let index = 1; index <= parts.length; index++) folders.add(parts.slice(0, index).join('/'));
  }
  if (folders.size > 400 || [...folders].some(path => Object.hasOwn(files, path))) throw new Error('Ein Pfad darf nicht zugleich Datei und Ordner sein.');
  if (entries.length ? !Object.hasOwn(files, data.activeFile) || !Object.hasOwn(files, data.entryFile)
    : data.activeFile !== '' || data.entryFile !== '') throw new Error('Aktive Datei und Startdatei m\u00fcssen im Workspace existieren; in leeren Workspaces bleiben beide Pfade leer.');
  return { format: 'pseudo2-workspace', version: 1, files, folders: [...folders].sort(), activeFile: data.activeFile, entryFile: data.entryFile };
}

/** Kleines, UI-unabhaengiges Projektmodell mit transaktionalen Importen. */
export class Pseudo2Workspace {
  private data: Pseudo2WorkspaceData;
  private compilation?: WorkspaceSource;
  private readonly listeners = new Set<(kind: 'content' | 'active' | 'structure', change?: WorkspaceFileChange) => void>();

  constructor(source: string, private readonly storageKey?: string) {
    this.data = parseWorkspace({ format: 'pseudo2-workspace', version: 1, files: { 'main.pseudo2': source }, folders: [], activeFile: 'main.pseudo2', entryFile: 'main.pseudo2' });
    if (storageKey) {
      try { const saved = localStorage.getItem(storageKey); if (saved) this.data = parseWorkspace(JSON.parse(saved)); }
      catch { /* Beschaedigte oder blockierte lokale Speicherung darf den Editorstart nicht verhindern. */ }
    }
  }

  get activeFile(): string { return this.data.activeFile; }
  get entryFile(): string { return this.data.entryFile; }
  get files(): Readonly<Record<string, string>> { return this.data.files; }
  get folders(): readonly string[] { return this.data.folders; }
  get source(): string { return this.data.files[this.data.activeFile] ?? ''; }

  /** Gibt eine unabhaengige Kopie zum Speichern oder fuer einen Analyse-Snapshot zurueck. */
  snapshot(): Pseudo2WorkspaceData { return parseWorkspace(this.data); }
  compile(): WorkspaceSource { return this.compilation ??= new WorkspaceSource(this.snapshot()); }

  /** Registriert eine abmeldbare Benachrichtigung fuer Editoradapter und Explorer. */
  subscribe(listener: (kind: 'content' | 'active' | 'structure', change?: WorkspaceFileChange) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Aktualisiert nur tatsaechlich geaenderten Inhalt; Reiterwechsel ist keine Quelltextaenderung. */
  update(source: string): void {
    if (source === this.source) return;
    if (!this.activeFile) throw new Error('Keine Datei ge\u00f6ffnet.');
    this.data.files[this.activeFile] = source;
    this.emit('content');
  }

  /** Oeffnet eine existierende Datei, ohne ihre Ausfuehrung zur Startdatei zu machen. */
  open(path: string): void {
    if (!Object.hasOwn(this.data.files, path)) throw new Error(`Datei nicht gefunden: ${path}`);
    if (path === this.activeFile) return;
    this.data.activeFile = path;
    this.emit('active');
  }

  /** Aendert die explizite Startdatei und invalidiert dadurch abhaengige Analysen. */
  setEntry(path: string): void {
    if (!Object.hasOwn(this.data.files, path)) throw new Error(`Datei nicht gefunden: ${path}`);
    if (path === this.entryFile) return;
    this.data.entryFile = path;
    this.emit('structure');
  }

  /** Erstellt eine Datei oder einen Ordner; vorhandene Pfade werden nie ueberschrieben. */
  create(path: string, folder = false): void {
    path = workspacePath(path);
    if (Object.hasOwn(this.data.files, path) || this.data.folders.includes(path)) throw new Error(`Pfad existiert bereits: ${path}`);
    const next = this.snapshot();
    if (folder) next.folders.push(path);
    else { next.files[path] = ''; next.activeFile = path; if (!next.entryFile) next.entryFile = path; }
    this.replace(next);
  }

  /**
   * Verschiebt eine Datei transaktional in einen vorhandenen Projektordner.
   * Inhalt und Dateiname bleiben erhalten; aktive Datei und Startdatei folgen
   * dem neuen Pfad. Kollisionen veraendern weder Projekt noch gespeicherte Entwuerfe.
   * @param path Existierender relativer Dateipfad.
   * @param folder Zielordner; ein leerer String bezeichnet den Workspace-Hauptordner.
   */
  moveFile(path: string, folder: string): void {
    path = workspacePath(path);
    if (!Object.hasOwn(this.data.files, path)) throw new Error(`Datei nicht gefunden: ${path}`);
    if (folder) {
      folder = workspacePath(folder);
      if (!this.data.folders.includes(folder)) throw new Error(`Ordner nicht gefunden: ${folder}`);
    }
    const to = [folder, path.split('/').pop()!].filter(Boolean).join('/');
    this.relocateFile(path, to);
  }

  /**
   * Aendert nur den Dateinamen innerhalb desselben Ordners. Der bestehende
   * Pfadwechselmechanismus erhaelt Inhalt, Startdatei und aktive Datei atomar.
   * @param path Existierende Projektdatei.
   * @param name Neuer vollstaendiger Dateiname mit Endung .pseudo2, ohne Ordnerpfad.
   */
  renameFile(path: string, name: string): void {
    path = workspacePath(path);
    name = workspacePath(name.trim());
    if (name.includes('/')) throw new Error('Bitte nur einen Dateinamen ohne Ordnerpfad angeben.');
    if (!name.endsWith('.pseudo2')) throw new Error('Der Dateiname muss mit .pseudo2 enden.');
    const parent = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
    this.relocateFile(path, [parent, name].filter(Boolean).join('/'));
  }

  /** Validiert Verschieben und Umbenennen vor jeder Aenderung am Projektzustand. */
  private relocateFile(path: string, to: string): void {
    if (!Object.hasOwn(this.data.files, path)) throw new Error(`Datei nicht gefunden: ${path}`);
    if (to === path) return;
    if (Object.hasOwn(this.data.files, to) || this.data.folders.includes(to)) throw new Error(`Pfad existiert bereits: ${to}`);
    const next = this.snapshot();
    next.files[to] = next.files[path]; delete next.files[path];
    if (next.activeFile === path) next.activeFile = to;
    if (next.entryFile === path) next.entryFile = to;
    this.data = parseWorkspace(next);
    this.emit('structure', { type: 'move', from: path, to });
  }

  /**
   * Entfernt ausschliesslich eine virtuelle Projektdatei. Nach dem Entfernen
   * der letzten Datei bleibt ein exportierbarer leerer Workspace erhalten.
   * @param path Existierender Dateipfad, der nach UI-Bestaetigung geloescht wird.
   * @param nextActiveFile Optionaler Nachbarreiter, falls die aktive Datei entfernt wird.
   */
  deleteFile(path: string, nextActiveFile?: string): void {
    path = workspacePath(path);
    if (!Object.hasOwn(this.data.files, path)) throw new Error(`Datei nicht gefunden: ${path}`);
    if (nextActiveFile !== undefined && (nextActiveFile === path || !Object.hasOwn(this.data.files, nextActiveFile))) {
      throw new Error('Die Ersatzdatei muss eine andere existierende Projektdatei sein.');
    }
    const next = this.snapshot(); delete next.files[path];
    if (next.activeFile === path) next.activeFile = nextActiveFile ?? Object.keys(next.files).sort()[0] ?? '';
    if (next.entryFile === path) next.entryFile = next.activeFile;
    this.data = parseWorkspace(next);
    this.emit('structure', { type: 'delete', path });
  }

  /** Importiert nur nach vollstaendiger Validierung; bestehende Dateikollisionen sind Fehler. */
  importFiles(files: Record<string, string>): void {
    const next = this.snapshot();
    for (const [path, source] of Object.entries(files)) {
      if (Object.hasOwn(next.files, path)) throw new Error(`Datei bereits vorhanden: ${path}`);
      next.files[path] = source;
    }
    const first = Object.keys(files)[0];
    if (first) { next.activeFile = first; if (!next.entryFile) next.entryFile = first; }
    this.replace(next);
  }

  /** Ersetzt das Projekt erst, nachdem Format, Pfade und Startdatei geprueft wurden. */
  replace(value: unknown): void { this.data = parseWorkspace(value); this.emit('structure'); }

  private emit(kind: 'content' | 'active' | 'structure', change?: WorkspaceFileChange): void {
    if (kind !== 'active') this.compilation = undefined;
    if (this.storageKey) {
      try { localStorage.setItem(this.storageKey, JSON.stringify(this.data)); }
      catch { /* Export bleibt auch bei vollem Browser-Speicher moeglich. */ }
    }
    for (const listener of this.listeners) listener(kind, change);
  }
}

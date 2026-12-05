/**
 * @file program-imports.ts
 * @brief Gemeinsame Importpfade und dateibezogene Sichtbarkeit fuer Sprachdienste.
 * @author Abdul
 */
import { AstUtils, type AstNode } from 'langium';
import { isFunctionDeclaration, isStructDeclaration, isVarDecl, type ImportDeclaration, type Instruction, type Program } from '../generated/ast.js';

/** Kontext eines nativen oder aus Workspace-Dateien aufgebauten Programms. */
export interface ProgramImports {
  composed: boolean;
  visible(node: AstNode): Instruction[];
  original?: Instruction[];
  module?(node: AstNode): string;
  callers?: WeakRef<Program>[];
}
const contexts = new WeakMap<Program, ProgramImports>();
const errors = new WeakMap<ImportDeclaration, string>();

/** Registriert den Importkontext vor der Namensaufloesung. */
export function configureProgramImports(program: Program, context: ProgramImports): void { contexts.set(program, context); }
/** Liefert den Kontext, ohne ein spaeter freigegebenes Dokument festzuhalten. */
export function programImports(program: Program): ProgramImports | undefined { return contexts.get(program); }
/** Unterscheidet globale Deklarationen verschiedener Importdateien. */
export function programModule(node: AstNode): string {
  const document = AstUtils.getDocument(node);
  return contexts.get(document.parseResult.value as Program)?.module?.(node) ?? document.uri.toString();
}
/** Aufruforte aus expliziten Importierern helfen bei Struct-/Array-Parameterinferenz. */
export function relatedPrograms(node: AstNode): Program[] {
  const program = AstUtils.getDocument(node).parseResult.value as Program;
  return contexts.get(program)?.callers?.flatMap(reference => {
    const caller = reference.deref(); return caller ? [caller] : [];
  }) ?? [program];
}
/** Liefert nur die Anweisungen des eigenen Moduls und seiner expliziten Imports. */
export function visibleInstructions(node: AstNode): Instruction[] {
  const program = AstUtils.getDocument(node).parseResult.value as Program;
  return contexts.get(program)?.visible(node) ?? program.instructions ?? [];
}
/** Bewahrt fuer Pretty Print den Originaltext der Startdatei statt einer Importexpansion. */
export function originalInstructions(program: Program): Instruction[] { return contexts.get(program)?.original ?? program.instructions; }
/** Registriert einen bereits aufgeloesten Importfehler an der Importanweisung. */
export function setImportError(node: ImportDeclaration, message?: string): void {
  if (message) errors.set(node, message); else errors.delete(node);
}
/** Meldung fuer die normale Langium-Validierung einer Importanweisung. */
export function importError(node: ImportDeclaration): string | undefined { return errors.get(node); }
/** Nur Deklarationen, nicht Demo-Aufrufe oder Schleifen, werden exportiert. */
export function isModuleDeclaration(node: Instruction): boolean {
  return isFunctionDeclaration(node) || isStructDeclaration(node) || isVarDecl(node);
}

/**
 * Normalisiert einen Import relativ zur importierenden Workspace-Datei.
 * Absolute Pfade, URLs und Ausbrueche aus dem Workspace sind nicht erlaubt.
 */
export function resolveImportPath(from: string, specifier: string): string {
  if (!specifier || /[\\:\x00-\x1f?#]/.test(specifier) || specifier.startsWith('/') || !specifier.endsWith('.pseudo2')) {
    throw new Error('Import erwartet einen relativen Pfad zu einer .pseudo2-Datei.');
  }
  const parts = from.split('/').slice(0, -1);
  for (const part of specifier.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') {
      if (!parts.length) throw new Error('Import darf den Workspace nicht verlassen.');
      parts.pop();
    } else parts.push(part);
  }
  return parts.join('/');
}

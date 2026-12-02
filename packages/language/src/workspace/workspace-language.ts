/**
 * @file workspace-language.ts
 * @brief Validiert Mehrdatei-Programme mit Langium und bewahrt echte Dateigrenzen.
 * @author Abdul
 */
import { AstUtils, DocumentState, isReference, URI, type AstNode, type LangiumDocument } from 'langium';
import type { Diagnostic } from 'vscode-languageserver-types';
import { isFunctionDeclaration, isStructDeclaration, isVarDecl, type Instruction, type Program } from '../generated/ast.js';
import type { createPseudo2Services } from '../pseudo2-module.js';
import type { WorkspaceSource } from './pseudo2-workspace.js';

/** Diagnose mit lokalen Dateizeilen und unveraendertem Langium-Meldungstext. */
export interface WorkspaceDiagnostic extends Diagnostic { path: string }

/** Zusammengehoeriger AST, Quellstand und Diagnosen eines Compilerlaufs. */
export interface WorkspaceAnalysis {
  document: LangiumDocument<Program>;
  diagnostics: WorkspaceDiagnostic[];
  source: WorkspaceSource;
}

/**
 * Vergleicht ausschliesslich Syntaxeigenschaften; Container, CST und spaeter
 * aufgeloeste Referenzen sind absichtlich ausgeschlossen. Dadurch werden auch
 * syntaktisch gueltige, aber ueber Dateigrenzen verschmolzene Anweisungen erkannt.
 */
function syntaxShape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(syntaxShape);
  if (!value || typeof value !== 'object') return value;
  if ('$refText' in value) return { reference: value.$refText };
  const node = value as Record<string, unknown>;
  return Object.fromEntries(Object.keys(node).filter(key => key === '$type' || !key.startsWith('$'))
    .sort().map(key => [key, syntaxShape(node[key])]));
}

/**
 * Beschraenkt einen bereits gelinkten AST auf das ausgewaehlte Programm. Aus
 * anderen Dateien bleiben nur transitiv referenzierte Deklarationen erhalten;
 * fremde Prints, Schleifen, Zuweisungen und unbenutzte Initialisierungen laufen
 * nicht mit. Benoetigte globale Initialisierungen stehen vor dem Hauptprogramm.
 * Referenzidentitaeten und CST-Zeilen bleiben fuer Generatoren und Debugger erhalten.
 * @param program Nach der Validierung einmalig zu beschraenkender Programm-AST.
 * @param source Dateigrenzen der gemeinsamen Uebersetzungseinheit.
 * @param path Datei, deren Top-Level-Anweisungen ausgefuehrt werden sollen.
 */
function selectExecutionFile(program: Program, source: WorkspaceSource, path: string): void {
  if (!source.files.some(file => file.path === path)) throw new Error(`Unbekannte Programmdatei: ${path}`);
  const active = program.instructions.filter(instruction =>
    source.location((instruction.$cstNode?.range.start.line ?? 0) + 1).path === path);
  const visited = new Set<Instruction>(active);
  const imports: Instruction[] = [];
  const visit = (instruction: Instruction): void => {
    for (const node of [instruction, ...AstUtils.streamAllContents(instruction)]) {
      for (const reference of AstUtils.streamReferences(node)) {
        if (!isReference(reference.reference)) continue;
        let target = reference.reference.ref;
        while (target?.$container && target.$container !== program) target = target.$container;
        if (target?.$container !== program || !(isVarDecl(target) || isFunctionDeclaration(target) || isStructDeclaration(target))
          || visited.has(target)) continue;
        visited.add(target);
        visit(target);
        imports.push(target);
      }
    }
  };
  active.forEach(visit);
  program.instructions = [...imports, ...active];
  AstUtils.linkContentToContainer(program);
}

/** Bildet auch mehrzeilige Diagnosebereiche auf genau eine Originaldatei ab. */
export function mapWorkspaceDiagnostic(source: WorkspaceSource, diagnostic: Diagnostic): WorkspaceDiagnostic {
  const start = source.location(diagnostic.range.start.line + 1);
  const end = source.location(diagnostic.range.end.line + 1);
  return { ...diagnostic, path: start.path, range: {
    start: { line: start.line - 1, character: diagnostic.range.start.character },
    end: { line: end.path === start.path ? end.line - 1 : start.line - 1,
      character: end.path === start.path ? diagnostic.range.end.character : diagnostic.range.start.character + 1 }
  } };
}

/**
 * Parst jede Datei einzeln auf Syntaxfehler und anschliessend als gemeinsame
 * Uebersetzungseinheit fuer Scoping, Typen und Generatoren. Isolierte Dateien
 * werden nicht gelinkt, weil ihre Referenzen bewusst andere Dateien benoetigen.
 * Alle temporaeren Indexeintraege werden auch bei Fehlern wieder entfernt.
 * @param validate Aktiviert vollstaendige Sprachvalidierung statt Completion-Recovery.
 * @param executionFile Optionales Ausfuehrungsziel; ohne Angabe bleibt der gesamte
 * AST fuer projektweite Sprachdienste erhalten. Die Auswahl erfolgt erst nach der Validierung.
 */
export async function analyzeWorkspace(
  services: ReturnType<typeof createPseudo2Services>, source: WorkspaceSource, uri: URI, validate = true,
  executionFile?: string
): Promise<WorkspaceAnalysis> {
  const factory = services.shared.workspace.LangiumDocumentFactory;
  const document = factory.fromString<Program>(source.text, uri);
  const diagnostics: WorkspaceDiagnostic[] = [];
  const originals = new Map<string, Program>();
  if (validate && source.files.length > 1) {
    for (const [index, file] of source.files.entries()) {
      const original = factory.fromString<Program>(file.source, URI.parse(`${uri.toString()}/part-${index}.pseudo2`));
      originals.set(file.path, original.parseResult.value);
      const syntax = await services.Pseudo2.validation.DocumentValidator.validateDocument(original, { categories: ['built-in'] });
      diagnostics.push(...syntax.map(diagnostic => ({ ...diagnostic, path: file.path })));
    }
  }
  try {
    await services.shared.workspace.DocumentBuilder.build([document], { validation: validate });
    diagnostics.push(...(document.diagnostics ?? []).map(diagnostic => mapWorkspaceDiagnostic(source, diagnostic)));
    if (validate && source.files.length > 1) {
      const instructions = document.parseResult.value.instructions;
      for (const file of source.files) {
        const combined = instructions.filter(instruction => source.location((instruction.$cstNode?.range.start.line ?? 0) + 1).path === file.path);
        if (JSON.stringify(syntaxShape(combined)) !== JSON.stringify(syntaxShape(originals.get(file.path)?.instructions ?? []))) {
          diagnostics.push({ path: file.path, severity: 1, range: { start: { line: 0, character: 0 }, end: { line: 0, character: 1 } },
            message: 'Eine Anweisung \u00fcberschreitet eine Dateigrenze. Jede Datei muss syntaktisch eigenst\u00e4ndig sein und auf oberster Ebene beginnen.' });
        }
      }
      const seen = new Map<string, AstNode>();
      for (const variable of instructions.filter(isVarDecl)) {
        if (seen.has(variable.name)) diagnostics.push(mapWorkspaceDiagnostic(source, {
          severity: 1, range: variable.$cstNode!.range,
          message: `Globale Variable '${variable.name}' ist in diesem Workspace mehrfach definiert.`
        }));
        seen.set(variable.name, variable);
      }
    }
    if (executionFile) selectExecutionFile(document.parseResult.value, source, executionFile);
    return { document, source, diagnostics };
  } finally {
    // Der oeffentliche Zustandswechsel entfernt auch Langiums interne Build-Historie,
    // ohne bereits aufgeloeste AST-Referenzen fuer den Generator zu trennen.
    services.shared.workspace.DocumentBuilder.resetToState(document, DocumentState.IndexedReferences);
    services.shared.workspace.IndexManager.remove(uri);
    services.shared.workspace.LangiumDocuments.deleteDocument(uri);
  }
}

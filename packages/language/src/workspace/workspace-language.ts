/**
 * @file workspace-language.ts
 * @brief Validiert das aktive Programm mit seinen expliziten Imports.
 * @author Abdul
 */
import { AstUtils, DocumentState, URI, type AstNode, type LangiumDocument } from 'langium';
import type { Diagnostic } from 'vscode-languageserver-types';
import { isImportDeclaration, type Program } from '../generated/ast.js';
import { configureProgramImports, isModuleDeclaration } from './program-imports.js';
import type { createPseudo2Services } from '../pseudo2-module.js';
import type { WorkspaceSource } from './pseudo2-workspace.js';

/** Diagnose mit lokalem Dateipfad und unveraendertem Langium-Meldungstext. */
export interface WorkspaceDiagnostic extends Diagnostic { path: string }

/** Zusammengehoeriger AST, Quellstand und Diagnosen eines einzelnen Programms. */
export interface WorkspaceAnalysis {
  document: LangiumDocument<Program>;
  diagnostics: WorkspaceDiagnostic[];
  source: WorkspaceSource;
}

/** Bildet eine Diagnose aus dem expandierten Programm auf die Originaldatei ab. */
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
 * Parst, linkt und validiert den aktiven Quellstand mit expliziten Imports.
 * Nicht importierte Dateien werden nicht als implizite Bibliotheken eingebunden.
 * Temporaere Indexeintraege werden auch bei Fehlern wieder entfernt.
 * @param validate Aktiviert vollstaendige Sprachvalidierung statt Completion-Recovery.
 */
export async function analyzeWorkspace(
  services: ReturnType<typeof createPseudo2Services>, source: WorkspaceSource, uri: URI, validate = true
): Promise<WorkspaceAnalysis> {
  const document = services.shared.workspace.LangiumDocumentFactory.fromString<Program>(source.text, uri);
  const program = document.parseResult.value;
  const ownFile = (node: AstNode): string => {
    let located: AstNode | undefined = node;
    while (located && located !== program && !located.$cstNode) located = located.$container;
    return located && located !== program ? source.location(located.$cstNode!.range.start.line + 1).path : source.entryFile;
  };
  const instructions = program.instructions;
  const original = instructions.filter(instruction => ownFile(instruction) === source.entryFile);
  configureProgramImports(program, { composed: true, original, module: ownFile, visible(node) {
    const path = ownFile(node);
    const visible = source.visibleFiles(path);
    return instructions.filter(instruction => ownFile(instruction) === path
      || visible.has(ownFile(instruction)) && isModuleDeclaration(instruction));
  } });
  program.instructions = instructions.filter(instruction => ownFile(instruction) === source.entryFile
    || isModuleDeclaration(instruction) || isImportDeclaration(instruction));
  AstUtils.linkContentToContainer(program);
  const diagnostics = [...source.diagnostics];
  try {
    if (validate && source.files.length > 1) {
      for (const [index, file] of source.files.entries()) {
        const part = services.shared.workspace.LangiumDocumentFactory.fromString<Program>(file.source, URI.parse(`${uri.toString()}/part-${index}.pseudo2`));
        const syntax = await services.Pseudo2.validation.DocumentValidator.validateDocument(part, { categories: ['built-in'] });
        diagnostics.push(...syntax.map(diagnostic => ({ ...diagnostic, path: file.path })));
      }
    }
    await services.shared.workspace.DocumentBuilder.build([document], { validation: validate });
    diagnostics.push(...(document.diagnostics ?? []).map(diagnostic => mapWorkspaceDiagnostic(source, diagnostic)));
    program.instructions = program.instructions.filter(instruction => !isImportDeclaration(instruction));
    AstUtils.linkContentToContainer(program);
    return { document, source, diagnostics };
  } finally {
    // Entfernt die Build-Historie, ohne aufgeloeste AST-Referenzen zu trennen.
    services.shared.workspace.DocumentBuilder.resetToState(document, DocumentState.IndexedReferences);
    services.shared.workspace.IndexManager.remove(uri);
    services.shared.workspace.LangiumDocuments.deleteDocument(uri);
  }
}

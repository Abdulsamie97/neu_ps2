/**
 * @file index.ts
 * @brief Öffentliche API des Pseudo2-Sprachpakets und kompakte Programmanalyse.
 * @author Abdul
 */

import { AstUtils, EmptyFileSystem, URI } from 'langium';
import type { LangiumServices } from 'langium/lsp';
import type { Diagnostic } from 'vscode-languageserver-types';
import { createPseudo2Services as createPseudo2ServicesImpl } from './pseudo2-module.js';
import type { Program } from './generated/ast.js';
import {
  isFunctionDeclaration,
  isStructDeclaration,
  isVarDecl
} from './generated/ast.js';

export * from './pseudo2-module.js';
export * from './pseudo2-completion.js';
export * from './pseudo2-line-comments.js';
export { isLineCommentShortcut } from './browser/editor-shortcuts.js';
export * from './diagnostic-message.js';
export * from './version.js';
export * from './workspace/pseudo2-workspace.js';
export * from './workspace/workspace-language.js';
export * from './workspace/load-workspace-source.js';
export * from './runtime/variable-inspector.js';
export { createDebugBreakpointBinder, type DebugBreakpoint, type DebugConditionInput } from './runtime/debug-breakpoint.js';
export * from './pseudo2-validator.js';
export * from './generators/javascript/langenerator.js';
export * from './generators/c/c-generator-core.js';
export * from './generators/c/c-generator-direct.js';
export * from './generators/pretty/generator-pretty.js';
export * from './generators/javascript/generator-context.js';
export * from './generators/generator-artifacts.js';
export * from './generators/graphviz/generator-graphviz-ast.js';
export * from './generators/graphviz/generator-graphviz-dep.js';
export * from './generators/graphviz/generator-graphviz-cfg.js';
export * from './generated/ast.js';
export * from './generated/grammar.js';
export * from './generated/module.js';

/** Wiederverwendete Language-Services für speicherinterne Zusammenfassungen. */
let summaryServices: LangiumServices | undefined;
/** Zähler für eindeutige URIs temporärer Zusammenfassungsdokumente. */
let summaryDocumentCounter = 0;

/**
 * Parst und validiert Pseudo2-Quelltext und erstellt eine strukturelle Kurzfassung.
 *
 * Die Services werden verzögert einmalig angelegt. Jedes Dokument erhält eine
 * eigene Memory-URI, damit Langiums Dokumentverwaltung frühere Analysen nicht
 * überschreibt. Die Zusammenfassung zählt Deklarationen und Diagnosen, führt das
 * Programm aber nicht aus.
 *
 * @param code Vollständiger Pseudo2-Quelltext.
 * @returns Mehrzeilige Zusammenfassung von Zeilen, Deklarationen und Diagnosen.
 */
export async function getSummaryFromCode(code: string): Promise<string> {
  if (code.trim().length === 0) {
    return 'Empty Pseudo2 program.';
  }

  summaryServices ??= createPseudo2ServicesImpl(EmptyFileSystem).Pseudo2;

  const documentFactory = summaryServices.shared.workspace.LangiumDocumentFactory;
  const documentBuilder = summaryServices.shared.workspace.DocumentBuilder;
  const document = documentFactory.fromString(code, URI.parse(`memory:/summary-${summaryDocumentCounter++}.pseudo2`));

  await documentBuilder.build([document], { validation: true });

  const program = document.parseResult.value as Program;
  const diagnostics = document.diagnostics ?? [];
  return getSummaryFromProgram(program, diagnostics);
}

/** Fasst einen bereits validierten Programm-AST einschliesslich expliziter Imports zusammen. */
export function getSummaryFromProgram(program: Program, diagnostics: readonly Diagnostic[] = []): string {
  const errors = diagnostics.filter(diagnostic => diagnostic.severity === 1);
  const warnings = diagnostics.filter(diagnostic => diagnostic.severity === 2);
  const contents = [...AstUtils.streamAllContents(program)];
  const structs = contents.filter(isStructDeclaration);
  const functions = contents.filter(isFunctionDeclaration);
  const globalFunctions = functions.filter(fn => fn.keyword === true);
  const methods = functions.filter(fn => fn.keyword !== true);
  const globalVariables = (program.instructions ?? []).filter(isVarDecl);

  return [
    `Lines: ${countLines(program.$cstNode?.text ?? '')}`,
    `Top-level instructions: ${program.instructions?.length ?? 0}`,
    `Global variables: ${formatNames(globalVariables.map(variable => variable.name))}`,
    `Structs: ${formatNames(structs.map(struct => struct.name))}`,
    `Functions: ${formatNames(globalFunctions.map(fn => fn.name))}`,
    `Methods: ${formatNames(methods.map(fn => fn.name))}`,
    `Diagnostics: ${errors.length} error(s), ${warnings.length} warning(s)`
  ].join('\n');
}

/**
 * Zählt Zeilen unabhängig von Windows- oder Unix-Zeilenenden.
 *
 * @param code Zu untersuchender Quelltext.
 * @returns Anzahl der durch Newlines getrennten Zeilen.
 */
function countLines(code: string): number {
  return code.replace(/\r/g, '').split('\n').length;
}

/**
 * Formatiert eine Namensliste für die Programzusammenfassung.
 *
 * @param names Namen in gewünschter Ausgabereihenfolge.
 * @returns Kommagetrennte Namen oder `(none)` für eine leere Liste.
 */
function formatNames(names: string[]): string {
  return names.length > 0 ? names.join(', ') : '(none)';
}

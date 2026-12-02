/**
 * @file workspace-language.ts
 * @brief Validiert die aktive Workspace-Datei als eigenstaendiges Programm.
 * @author Abdul
 */
import { DocumentState, type LangiumDocument, type URI } from 'langium';
import type { Diagnostic } from 'vscode-languageserver-types';
import type { Program } from '../generated/ast.js';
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

/** Ergaenzt den Dateipfad; alle Positionen sind bereits lokale Quellpositionen. */
export function mapWorkspaceDiagnostic(source: WorkspaceSource, diagnostic: Diagnostic): WorkspaceDiagnostic {
  return { ...diagnostic, path: source.files[0]?.path ?? '' };
}

/**
 * Parst, linkt und validiert ausschliesslich den aktiven Quellstand. Fremde
 * Dateien werden weder analysiert noch als implizite Bibliotheken eingebunden.
 * Temporaere Indexeintraege werden auch bei Fehlern wieder entfernt.
 * @param validate Aktiviert vollstaendige Sprachvalidierung statt Completion-Recovery.
 */
export async function analyzeWorkspace(
  services: ReturnType<typeof createPseudo2Services>, source: WorkspaceSource, uri: URI, validate = true
): Promise<WorkspaceAnalysis> {
  const document = services.shared.workspace.LangiumDocumentFactory.fromString<Program>(source.text, uri);
  try {
    await services.shared.workspace.DocumentBuilder.build([document], { validation: validate });
    return { document, source,
      diagnostics: (document.diagnostics ?? []).map(diagnostic => mapWorkspaceDiagnostic(source, diagnostic)) };
  } finally {
    // Entfernt die Build-Historie, ohne aufgeloeste AST-Referenzen zu trennen.
    services.shared.workspace.DocumentBuilder.resetToState(document, DocumentState.IndexedReferences);
    services.shared.workspace.IndexManager.remove(uri);
    services.shared.workspace.LangiumDocuments.deleteDocument(uri);
  }
}

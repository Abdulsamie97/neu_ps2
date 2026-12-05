/**
 * @file load-workspace-source.ts
 * @brief Laedt nur explizite Importdateien ueber einen vom Host bereitgestellten Leser.
 * @author Abdul
 */
import { EmptyFileSystem } from 'langium';
import { isImportDeclaration, type Program } from '../generated/ast.js';
import { createPseudo2Services } from '../pseudo2-module.js';
import { parseWorkspace, WorkspaceSource, WORKSPACE_LIMITS } from './pseudo2-workspace.js';
import { resolveImportPath } from './program-imports.js';

/** Hostunabhaengiger Einstieg fuer CLI und VS Code, ohne Dateisystem- oder Netzwerkabhaengigkeit. */
export async function loadWorkspaceSource(entryFile: string, readFile: (path: string) => Promise<string>): Promise<WorkspaceSource> {
  const files: Record<string, string> = Object.create(null);
  const attempted = new Set<string>();
  let bytes = 0;
  const parser = createPseudo2Services(EmptyFileSystem).Pseudo2.parser.LangiumParser;
  const visit = async (path: string): Promise<void> => {
    if (attempted.has(path)) return;
    if (attempted.size >= WORKSPACE_LIMITS.files) throw new Error('Ein Programm darf h\u00f6chstens 200 Dateien importieren.');
    attempted.add(path);
    let source: string;
    try { source = await readFile(path); }
    catch (error) { if (path === entryFile) throw error; else return; }
    const size = new TextEncoder().encode(source).length;
    bytes += size;
    if (size > WORKSPACE_LIMITS.fileBytes || bytes > WORKSPACE_LIMITS.totalBytes) {
      throw new Error('Import \u00fcberschreitet die Quelltextgrenze (2 MB je Datei, 10 MB insgesamt).');
    }
    files[path] = source;
    const program = parser.parse<Program>(source).value;
    for (const declaration of program.instructions.filter(isImportDeclaration)) {
      let target: string;
      try { target = resolveImportPath(path, declaration.path); } catch { continue; }
      await visit(target);
    }
  };
  await visit(entryFile);
  return new WorkspaceSource(parseWorkspace({ format: 'pseudo2-workspace', version: 1,
    files, folders: [], activeFile: entryFile, entryFile }));
}

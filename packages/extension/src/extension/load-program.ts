/**
 * @file load-program.ts
 * @brief Gemeinsamer Import-Lader fuer VS-Code-Ausfuehrung und Debugger.
 * @author Abdul
 */
import * as path from 'node:path';
import { URI } from 'langium';
import { analyzeWorkspace, loadWorkspaceSource, type createPseudo2Services } from 'pseudo2-language';

let counter = 0;
/** Laedt aktuelle Editorinhalte ueber den Host, einschliesslich ungespeicherter Importdateien. */
export async function loadProgram(services: ReturnType<typeof createPseudo2Services>, file: string, read: (path: string) => Promise<string>) {
  const root = path.parse(path.resolve(file)).root;
  const entry = path.relative(root, file).split(path.sep).join('/');
  const source = await loadWorkspaceSource(entry, relative => read(path.join(root, relative)));
  const analysis = await analyzeWorkspace(services, source, URI.parse(`memory:/vscode-program-${counter++}.pseudo2`));
  return { ...analysis, root };
}

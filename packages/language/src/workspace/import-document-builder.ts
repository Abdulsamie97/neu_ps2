/**
 * @file import-document-builder.ts
 * @brief Laedt explizite Imports fuer native Langium-Dokumente und den Language Server.
 * @author Abdul
 */
import { AstUtils, Cancellation, DefaultDocumentBuilder, DocumentState, interruptAndCheck, isOperationCancelled,
  type BuildOptions, type LangiumDocument, type URI } from 'langium';
import { isImportDeclaration, isProgram, type Program } from '../generated/ast.js';
import { configureProgramImports, isModuleDeclaration, programImports, resolveImportPath, setImportError } from './program-imports.js';

/** Bildet einen relativen Import ohne Netzwerkzugriff auf dasselbe URI-Dateisystem ab. */
export function importUri(from: URI, specifier: string): URI {
  return from.with({ path: '/' + resolveImportPath(from.path.slice(1), specifier), query: '', fragment: '' });
}

/** Erweitert den normalen Langium-Build nur um tatsaechlich importierte Dokumente. */
export class ImportDocumentBuilder extends DefaultDocumentBuilder {
  private readonly dependencies = new WeakMap<LangiumDocument, Set<string>>();

  protected override shouldRelink(document: LangiumDocument, changed: Set<string>): boolean {
    return [...this.dependencies.get(document) ?? []].some(uri => changed.has(uri))
      || super.shouldRelink(document, changed);
  }

  protected override async buildDocuments(documents: LangiumDocument[], options: BuildOptions, token: Cancellation.CancellationToken): Promise<void> {
    const all = new Map(documents.map(document => [document.uri.toString(), document]));
    const graph = new Map<Program, Program[]>();
    const visiting = new Set<string>(), visited = new Set<string>();
    const visit = async (document: LangiumDocument): Promise<void> => {
      await interruptAndCheck(token);
      const key = document.uri.toString();
      if (visited.has(key)) return;
      if (document.state < DocumentState.Parsed) await this.langiumDocumentFactory.update(document, token);
      const program = document.parseResult.value;
      if (!isProgram(program) || programImports(program)?.composed) { visited.add(key); return; }
      visiting.add(key);
      const imports: Program[] = [];
      graph.set(program, imports);
      const dependencies = new Set<string>(); this.dependencies.set(document, dependencies);
      for (const declaration of program.instructions.filter(isImportDeclaration)) {
        setImportError(declaration);
        try {
          const target = importUri(document.uri, declaration.path);
          dependencies.add(target.toString());
          if (visiting.has(target.toString())) throw new Error(`Importzyklus bei ${declaration.path}.`);
          const imported = all.get(target.toString()) ?? await this.langiumDocuments.getOrCreateDocument(target, token);
          all.set(target.toString(), imported);
          await visit(imported);
          if (isProgram(imported.parseResult.value) && !imports.includes(imported.parseResult.value)) imports.push(imported.parseResult.value);
        } catch (error) {
          if (isOperationCancelled(error)) throw error;
          setImportError(declaration, error instanceof Error && error.message.startsWith('Import')
            ? error.message : `Importierte Datei nicht gefunden oder nicht lesbar: ${declaration.path}`);
        }
      }
      visiting.delete(key); visited.add(key);
    };
    for (const document of documents) await visit(document);
    const modules = [];
    for (const program of graph.keys()) {
      const seen = new Set<Program>(), result: Program[] = [];
      const collect = (current: Program): void => {
        if (seen.has(current)) return;
        seen.add(current); (graph.get(current) ?? []).forEach(collect); result.push(current);
      };
      collect(program);
      const visible = result.flatMap(current => current === program ? current.instructions : current.instructions.filter(isModuleDeclaration));
      modules.push({ program, visible, reachable: seen });
    }
    for (const { program, visible, reachable } of modules) {
      const dependencies = new Set([...reachable].flatMap(current =>
        [...this.dependencies.get(AstUtils.getDocument(current)) ?? []]));
      this.dependencies.set(AstUtils.getDocument(program), dependencies);
      const callers = modules.filter(module => module.reachable.has(program)).map(module => module.program);
      const previous = programImports(program)?.callers?.flatMap(reference => {
        const caller = reference.deref(); return caller ? [caller] : [];
      });
      // Aufruforte bestimmen Parameter-/Attributtypen auch bei bereits validierten Bibliotheken.
      if (previous && (previous.length !== callers.length || callers.some(caller => !previous.includes(caller)))) {
        this.resetToState(AstUtils.getDocument(program), DocumentState.ComputedScopes);
      }
      configureProgramImports(program, { composed: false, visible: () => visible,
        callers: callers.map(caller => new WeakRef(caller)) });
    }
    await super.buildDocuments([...all.values()], options, token);
  }
}

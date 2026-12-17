/** Symbolaktionen verwenden aufgelöste Langium-Referenzen, niemals Textähnlichkeiten. */
import { AstUtils, CstUtils, EmptyFileSystem, URI, isReference, type AstNode, type CstNode } from 'langium';
import { createPseudo2Services } from '../pseudo2-module.js';
import { analyzeWorkspace, type WorkspaceAnalysis } from '../workspace/workspace-language.js';
import { WorkspaceSource, parseWorkspace, type Pseudo2WorkspaceData } from '../workspace/pseudo2-workspace.js';

export interface SymbolLocation { path: string; from: number; to: number; line: number; column: number; name: string }
let counter = 0;

function location(analysis: WorkspaceAnalysis, node: CstNode): SymbolLocation {
  const file = [...analysis.source.files].reverse().find(file => file.offset <= node.offset)!;
  return { path: file.path, from: node.offset - file.offset, to: node.end - file.offset,
    line: node.range.start.line + 2 - file.startLine, column: node.range.start.character + 1, name: node.text };
}

export async function inspectWorkspaceSymbol(data: Pseudo2WorkspaceData, offset: number) {
  const services = createPseudo2Services(EmptyFileSystem, { verificationCompletions: false });
  const analyze = (snapshot: Pseudo2WorkspaceData) => analyzeWorkspace(services, new WorkspaceSource(snapshot), URI.parse(`memory:/symbols-${++counter}.pseudo2`));
  const analysis = await analyze(data);
  const root = analysis.document.parseResult.value;
  const position = analysis.source.programOffset(data.activeFile, offset);
  let leaf = CstUtils.findLeafNodeAtOffset(root.$cstNode!, position);
  let target = leaf && services.Pseudo2.references.References.findDeclarations(leaf)[0];
  let nameNode = target && services.Pseudo2.references.NameProvider.getNameNode(target);
  if (!nameNode && position > 0) {
    leaf = CstUtils.findLeafNodeAtOffset(root.$cstNode!, position - 1);
    target = leaf && services.Pseudo2.references.References.findDeclarations(leaf)[0];
    nameNode = target && services.Pseudo2.references.NameProvider.getNameNode(target);
  }
  if (!target || !nameNode) throw new Error('An dieser Stelle wurde kein aufgelöstes Symbol gefunden.');
  const definition = location(analysis, nameNode);
  const same = (left: SymbolLocation, right: SymbolLocation) => left.path === right.path && left.from === right.from;
  const usages = new Map<string, SymbolLocation>();
  const affected = new Set<string>();
  const parts = new Map<string, WorkspaceAnalysis>();
  const add = (value: SymbolLocation) => usages.set(`${value.path}:${value.from}`, value);
  add(definition);
  for (const path of Object.keys(data.files)) {
    const snapshot = { ...data, activeFile: path };
    const source = new WorkspaceSource(snapshot);
    if (!source.visibleFiles(path).has(definition.path)) continue;
    const part = path === data.activeFile ? analysis : await analyze(snapshot);
    let used = false;
    for (const node of AstUtils.streamAst(part.document.parseResult.value)) {
      const ownName = services.Pseudo2.references.NameProvider.getNameNode(node);
      if (ownName && same(location(part, ownName), definition)) used = true;
      for (const reference of AstUtils.streamReferences(node)) {
        if (!isReference(reference.reference)) continue;
        const declaration = reference.reference.ref as AstNode | undefined;
        const declaredName = declaration && services.Pseudo2.references.NameProvider.getNameNode(declaration);
        const refNode = reference.reference.$refNode;
        if (declaredName && refNode && same(location(part, declaredName), definition)) { add(location(part, refNode)); used = true; }
      }
    }
    if (used) {
      affected.add(path);
      parts.set(path, part);
      if (part.diagnostics.some(diagnostic => diagnostic.severity === 1)) throw new Error(`Bitte zuerst die Fehler im betroffenen Programm ${path} korrigieren.`);
    }
  }
  const references = [...usages.values()].sort((a, b) => a.path.localeCompare(b.path) || a.from - b.from);
  return {
    definition, references,
    async rename(name: string): Promise<Pseudo2WorkspaceData> {
      if (!/^[A-Za-z_][A-Za-z_0-9]*$/.test(name)) throw new Error('Bitte einen gültigen Pseudo2-Bezeichner eingeben.');
      const next = parseWorkspace(data);
      const mapOffset = (path: string, offset: number) => offset + references.filter(ref => ref.path === path && ref.from < offset)
        .reduce((change, ref) => change + name.length - (ref.to - ref.from), 0);
      const mappedDefinition = { ...definition, from: mapOffset(definition.path, definition.from) };
      for (const ref of [...references].sort((a, b) => b.from - a.from)) next.files[ref.path] = next.files[ref.path].slice(0, ref.from) + name + next.files[ref.path].slice(ref.to);
      for (const path of affected) {
        const before = parts.get(path)!;
        const original = [...AstUtils.streamAst(before.document.parseResult.value)].find(node => {
          const named = services.Pseudo2.references.NameProvider.getNameNode(node); return named && same(location(before, named), definition);
        });
        if (original && [...AstUtils.streamAst(before.document.parseResult.value)].some(node => node !== original && node.$container === original.$container
          && services.Pseudo2.references.NameProvider.getName(node) === name)) throw new Error('Dieser Name ist im gleichen Geltungsbereich bereits vergeben.');
        const checked = await analyze({ ...next, activeFile: path });
        if (checked.diagnostics.some(diagnostic => diagnostic.severity === 1)) throw new Error('Dieser Name verursacht einen Namenskonflikt oder ist ein reserviertes Wort. Es wurde nichts geändert.');
        // Auch unberührte Referenzen dürfen durch den neuen Namen nicht auf ein anderes Symbol zeigen.
        for (const node of AstUtils.streamAst(before.document.parseResult.value)) for (const info of AstUtils.streamReferences(node)) {
          const reference = info.reference;
          if (!isReference(reference) || !reference.ref || !reference.$refNode) continue;
          const declared = services.Pseudo2.references.NameProvider.getNameNode(reference.ref); if (!declared) continue;
          const oldLocation = location(before, reference.$refNode), oldDeclaration = location(before, declared);
          const position = checked.source.programOffset(oldLocation.path, mapOffset(oldLocation.path, oldLocation.from));
          const leaf = CstUtils.findLeafNodeAtOffset(checked.document.parseResult.value.$cstNode!, position);
          const target = leaf && services.Pseudo2.references.References.findDeclarations(leaf)[0];
          const named = target && services.Pseudo2.references.NameProvider.getNameNode(target);
          const expected = same(oldDeclaration, definition) ? mappedDefinition : { ...oldDeclaration, from: mapOffset(oldDeclaration.path, oldDeclaration.from) };
          if (!named || !same(location(checked, named), expected)) throw new Error('Dieser Name würde eine andere Variable verdecken. Es wurde nichts geändert.');
        }
      }
      return next;
    }
  };
}

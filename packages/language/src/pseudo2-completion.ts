/**
 * @file pseudo2-completion.ts
 * @brief Trennt Pseudo2-Vorschlaege von eingebetteten VeriFast-Annotationen.
 * @author Abdul
 */

import { CstUtils, GrammarAST, type ReferenceInfo, type LangiumDocument } from 'langium';
import { CompletionItemKind, type CompletionParams, type CancellationToken } from 'vscode-languageserver';
import { DefaultCompletionProvider, type CompletionContext, type CompletionValueItem, type LangiumServices } from 'langium/lsp';
import { isAttRef, isExpr, isMethRef, isProgram, isStructDeclaration } from './generated/ast.js';
import { visibleInstructions } from './workspace/program-imports.js';

const VERIFICATION_KEYWORDS = new Set([
  'assume', 'close', 'decreases', 'ensures', 'invariant', 'leak',
  'open', 'requires', 'result', 'terminates', 'undefined', 'INT_MAX', 'INT_MIN', 'length'
]);

/** @returns Ob ein Schluesselwort nur zur VeriFast-Spezifikation gehoert. */
export function isVerificationKeyword(value: string): boolean {
  return value.startsWith('vf_') || VERIFICATION_KEYWORDS.has(value);
}

/** @returns Ob die aktuelle Zeile mit einer Pseudo2-VeriFast-Annotation beginnt. */
export function isVerificationAnnotationLine(linePrefix: string): boolean {
  return /^\s*(?:\/\/)?@/.test(linePrefix);
}

/** Verbirgt VeriFast-Schluesselwoerter im ausfuehrbaren Pseudo2-Code. */
export class Pseudo2CompletionProvider extends DefaultCompletionProvider {
  constructor(services: LangiumServices, private readonly verificationCompletions = true) {
    super(services);
  }

  override async getCompletion(document: LangiumDocument, params: CompletionParams, cancelToken?: CancellationToken) {
    const result = await super.getCompletion(document, params, cancelToken);
    const line = document.textDocument.getText({ start: { line: params.position.line, character: 0 }, end: params.position });
    const prefix = line.match(/=\s*(new_[\w]*)$/)?.[1];
    const program = document.parseResult.value;
    if (!this.verificationCompletions || !prefix || !isVerificationAnnotationLine(line) || !isProgram(program)) return result;
    const items = visibleInstructions(program).filter(isStructDeclaration).map(struct => `new_${struct.name}`)
      .filter(name => name.startsWith(prefix)).map(name => ({
        label: name, kind: CompletionItemKind.Struct, detail: 'Besitz am Allokationsblock des Structs',
        textEdit: { range: { start: { line: params.position.line, character: params.position.character - prefix.length }, end: params.position }, newText: name }
      }));
    return { isIncomplete: false, items };
  }

  /** Verbindet noch unvollstaendige Membernamen mit dem Empfaenger vor dem Punkt. */
  protected override getReferenceCandidates(reference: ReferenceInfo, context: CompletionContext) {
    const member = reference.container;
    if (isAttRef(member) || isMethRef(member)) {
      const dot = context.textDocument.getText().lastIndexOf('.', context.offset);
      const root = context.document.parseResult.value.$cstNode;
      const node = root && dot > 0 ? CstUtils.findLeafNodeBeforeOffset(root, dot - 1)?.astNode : undefined;
      const receiver = isAttRef(node) || isMethRef(node) ? node.$container : isExpr(node) ? node : undefined;
      if (receiver) {
        const owner = isAttRef(member)
          ? { $type: 'AttSelection' as const, receiver, attref: member, $container: receiver }
          : { $type: 'MethSelection' as const, receiver, methref: member, $container: receiver };
        return super.getReferenceCandidates({ ...reference, container: { ...member, $container: owner } }, context);
      }
    }
    const candidates = super.getReferenceCandidates(reference, context);
    return this.verificationCompletions ? candidates : candidates.filter(candidate => candidate.type !== 'SpecGhost');
  }

  protected override fillCompletionItem(context: CompletionContext, value: CompletionValueItem) {
    const item = super.fillCompletionItem(context, value);
    const before = context.textDocument.getText().slice(0, context.offset);
    const prefix = before.match(/[_a-zA-Z]\w*$/)?.[0].toLowerCase();
    return item && (!prefix || item.label.toLowerCase().startsWith(prefix)) ? item : undefined;
  }

  protected override filterKeyword(context: CompletionContext, keyword: GrammarAST.Keyword): boolean {
    if (!super.filterKeyword(context, keyword)) return false;
    if (!isVerificationKeyword(keyword.value) && keyword.value !== 'assert') return true;
    const linePrefix = context.textDocument.getText({
      start: { line: context.position.line, character: 0 },
      end: context.position
    });
    const annotation = isVerificationAnnotationLine(linePrefix);
    return keyword.value === 'assert' && !annotation || this.verificationCompletions && annotation;
  }
}

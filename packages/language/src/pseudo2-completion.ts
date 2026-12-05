/**
 * @file pseudo2-completion.ts
 * @brief Trennt Pseudo2-Vorschlaege von eingebetteten VeriFast-Annotationen.
 * @author Abdul
 */

import { CstUtils, GrammarAST, type ReferenceInfo } from 'langium';
import { DefaultCompletionProvider, type CompletionContext, type CompletionValueItem, type LangiumServices } from 'langium/lsp';
import { isAttRef, isExpr, isMethRef } from './generated/ast.js';

const VERIFICATION_KEYWORDS = new Set([
  'assert', 'assume', 'close', 'decreases', 'ensures', 'invariant', 'leak',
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
    return super.getReferenceCandidates(reference, context);
  }

  protected override fillCompletionItem(context: CompletionContext, value: CompletionValueItem) {
    const item = super.fillCompletionItem(context, value);
    const before = context.textDocument.getText().slice(0, context.offset);
    const prefix = before.match(/[_a-zA-Z]\w*$/)?.[0].toLowerCase();
    return item && (!prefix || item.label.toLowerCase().startsWith(prefix)) ? item : undefined;
  }

  protected override filterKeyword(context: CompletionContext, keyword: GrammarAST.Keyword): boolean {
    if (!super.filterKeyword(context, keyword)) return false;
    if (!isVerificationKeyword(keyword.value)) return true;
    const linePrefix = context.textDocument.getText({
      start: { line: context.position.line, character: 0 },
      end: context.position
    });
    return this.verificationCompletions && isVerificationAnnotationLine(linePrefix);
  }
}

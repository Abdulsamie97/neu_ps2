/**
 * @file expression-evaluation.ts
 * @brief Begrenzt vorbereitende C-Schritte auf unbedingt ausgewertete AST-Teile.
 * @author Abdul
 */
import { AstUtils, type AstNode } from 'langium';
import { isConditionalExpr, type Expr } from '../generated/ast.js';

/**
 * Liefert Knoten in Quellreihenfolge, behandelt ?: aber als atomaren Ausdruck.
 * Seine Bedingung und Zweige verbleiben im nativen C-Ausdruck. Dadurch werden
 * Updates, Heapzugriffe und Allokationen nicht aus einem ungewaehlten Zweig
 * herausgezogen und die Bedingung wird nicht vorzeitig ausgewertet.
 * @param expression Wurzel des vorzubereitenden Ausdrucks.
 * @returns Knoten, die vor dem umgebenden Ausdruck materialisiert werden duerfen.
 */
export function eagerExpressionNodes(expression: Expr): AstNode[] {
  const nodes: AstNode[] = [];
  const visit = (node: AstNode): void => {
    nodes.push(node);
    if (!isConditionalExpr(node)) for (const child of AstUtils.streamContents(node)) visit(child);
  };
  visit(expression);
  return nodes;
}

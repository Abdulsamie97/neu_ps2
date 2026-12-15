/** Bestimmt bekannte Arraylängen ausschließlich aus dem aufgelösten AST. */
import { AstUtils } from 'langium';
import { isArrayLiteral, isIntLiteral, isVarDecl, isVarRef, isGrouping, isOr, isAnd, isEquality,
  isComparison, isAddition, isMultiplication, isExponentiation, isProgram, isAssignment, type Expr } from '../generated/ast.js';

function unwrap(expression: Expr): Expr {
  if (isGrouping(expression)) return unwrap(expression.value);
  if ((isOr(expression) || isAnd(expression) || isEquality(expression) || isComparison(expression)
    || isAddition(expression) || isMultiplication(expression) || isExponentiation(expression)) && expression.right.length === 0) {
    return unwrap(expression.left);
  }
  return expression;
}

export function staticArrayLength(expression: Expr, visited = new Set<Expr>()): number | undefined {
  const value = unwrap(expression);
  if (visited.has(value)) return undefined;
  visited.add(value);
  if (isArrayLiteral(value)) return value.elems.length;
  if (isVarRef(value) && !value.index && isVarDecl(value.ref.ref)) {
    const declaration = value.ref.ref;
    const program = AstUtils.getContainerOfType(declaration, isProgram);
    if (program && AstUtils.streamAllContents(program).some(node => isAssignment(node)
      && isVarRef(node.sel) && !node.sel.index && node.sel.ref.ref === declaration)) return undefined;
    if (declaration.isArrayVariable && declaration.size) {
      const size = unwrap(declaration.size);
      return isIntLiteral(size) ? size.value : undefined;
    }
    if (declaration.initializer) return staticArrayLength(declaration.initializer, visited);
  }
  return undefined;
}

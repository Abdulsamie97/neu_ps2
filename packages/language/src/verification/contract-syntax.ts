/** Gemeinsame AST-Abfragen für kompakte Heapverträge, Scoping und Typableitung. */
import { AstUtils, type AstNode } from 'langium';
import type { Expr, SpecGhost, StructDeclaration, VerificationAnnotation } from '../generated/ast.js';
import {
  isAddition, isAnd, isComparison, isEquality, isExponentiation, isFunctionDeclaration,
  isGrouping, isMultiplication, isOr, isProgram, isSpecAllocation, isSpecGhost,
  isStructDeclaration, isVerificationAnnotation
} from '../generated/ast.js';
import { visibleInstructions } from '../workspace/program-imports.js';

export function unwrapContract(expression: Expr): Expr {
  if (isGrouping(expression)) return unwrapContract(expression.value);
  if ((isOr(expression) || isAnd(expression) || isEquality(expression) || isComparison(expression) ||
      isAddition(expression) || isMultiplication(expression) || isExponentiation(expression)) && expression.right.length === 0) {
    return unwrapContract(expression.left);
  }
  return expression;
}

export function contractNodes(node: AstNode): AstNode[] {
  return [node, ...AstUtils.streamAllContents(node)];
}

export function hasCompactContract(node: AstNode): boolean {
  return contractNodes(node).some(part => isSpecGhost(part) || isSpecAllocation(part) ||
    isEquality(part) && part.op.includes('='));
}

/** Bindungen der Vorbedingung gelten auch in der Nachbedingung und in Beweisannotationen. */
export function visibleSpecGhosts(node: AstNode): SpecGhost[] {
  const annotation = AstUtils.getContainerOfType(node, isVerificationAnnotation);
  const fn = AstUtils.getContainerOfType(node, isFunctionDeclaration);
  if (!fn) return [];
  const clauses = fn.annotations.filter(part => part.kind === 'requires' ||
    annotation?.kind === 'ensures' && part.kind === 'ensures');
  return clauses.flatMap(part => contractNodes(part).filter(isSpecGhost));
}

export function ghostSource(ghost: SpecGhost): Expr | undefined {
  let parent = ghost.$container;
  while (parent && !isVerificationAnnotation(parent)) {
    if (isEquality(parent) && parent.right.length === 1 && parent.op[0] === '=') {
      const left = unwrapContract(parent.left), right = unwrapContract(parent.right[0]);
      if (left === ghost) return right;
      if (right === ghost) return left;
      return undefined;
    }
    parent = parent.$container;
  }
  return undefined;
}

export function allocationStruct(allocation: Expr): StructDeclaration | undefined {
  if (!isSpecAllocation(allocation)) return undefined;
  const program = AstUtils.getContainerOfType(allocation, isProgram);
  return program && visibleInstructions(program).filter(isStructDeclaration)
    .find(struct => struct.name === allocation.name.slice(4));
}

/** Zerlegt ausschließlich die äußere Konjunktion; ODER und Negation bleiben unverändert. */
export function contractAtoms(annotations: VerificationAnnotation[]): Expr[] {
  const flatten = (value: Expr): Expr[] => {
    const expression = unwrapContract(value);
    return isAnd(expression) ? [expression.left, ...expression.right].flatMap(flatten) : [expression];
  };
  return annotations.flatMap(annotation => annotation.condition ? flatten(annotation.condition) : []);
}

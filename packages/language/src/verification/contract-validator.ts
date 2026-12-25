/** Prüft Bindungen und Allokationsbeschreibungen der kompakten Vertragsnotation. */
import { AstUtils, type AstNode, type ValidationAcceptor } from 'langium';
import type { VerificationAnnotation } from '../generated/ast.js';
import {
  isAttSelection, isConditionalExpr, isEquality, isFunctionDeclaration, isNot, isOr,
  isSpecAllocation, isSpecGhost, isStringLiteral, isVarRef, isVerificationAnnotation,
  isStructAttDeclaration, isVarDecl, isProgram, isResultExpr
} from '../generated/ast.js';
import { allocationStruct, contractAtoms, contractNodes, ghostSource, hasCompactContract,
  unwrapContract, visibleSpecGhosts } from './contract-syntax.js';

export function checkCompactContract(annotation: VerificationAnnotation, accept: ValidationAcceptor): void {
  if (!hasCompactContract(annotation)) return;
  const fn = AstUtils.getContainerOfType(annotation, isFunctionDeclaration);
  if (!fn) return;
  const fail = (message: string, node: AstNode = annotation) =>
    accept('error', message, { node, code: 'INVALID_HEAP_CONTRACT' });
  const contracts = fn.annotations.filter(part => part.kind === 'requires' || part.kind === 'ensures');
  if (contracts.some(part => part.condition && isStringLiteral(unwrapContract(part.condition)))) {
    fail('Kompakte Heapverträge dürfen nicht mit nativen Annotationsstrings derselben Funktion gemischt werden.');
  }
  const nodes = contractNodes(annotation);
  for (const expression of nodes) {
    if (isSpecGhost(expression)) {
      const source = ghostSource(expression);
      const location = source && isVarRef(source) && (isStructAttDeclaration(source.ref?.ref) ||
        isVarDecl(source.ref?.ref) && isProgram(source.ref.ref.$container));
      if (!source || !(isAttSelection(source) || isSpecAllocation(source) || location)) {
        fail(`Logischer Name '?${expression.name}' muss direkt an ein Feld, eine globale Variable oder new_Struct gebunden werden.`, expression);
      }
      if (visibleSpecGhosts(expression).filter(other => other.name === expression.name).length > 1) {
        fail(`Logischer Name '?${expression.name}' wird mehrfach gebunden. Später nur '${expression.name}' verwenden.`, expression);
      }
      if (fn.params.some(parameter => parameter.name === expression.name)) {
        fail(`Logischer Name '?${expression.name}' darf keinen Funktionsparameter verdecken.`, expression);
      }
      if (expression.name.startsWith('new_')) fail('Der Präfix new_ ist in Annotationen für Allokationsbeschreibungen reserviert.', expression);
    }
    if (isResultExpr(expression) && annotation.kind !== 'ensures') {
      fail('result darf in einem kompakten Vertrag nur in ensures stehen.', expression);
    }
    if (isSpecAllocation(expression)) {
      if (!allocationStruct(expression)) fail(`Unbekannter Struct '${expression.name.slice(4)}' in '${expression.name}'.`, expression);
      const equality = AstUtils.getContainerOfType(expression, isEquality);
      if (!equality || equality.op[0] !== '=' || equality.right.length !== 1) {
        fail('new_Struct ist nur als Allokationsbeschreibung in einer Gleichheitsaussage erlaubt.', expression);
      }
    }
    if (isOr(expression) && expression.right.length || isNot(expression) || isConditionalExpr(expression)) {
      fail('Kompakte Heapverträge unterstützen hier nur UND-Verknüpfungen, keine Negation, ODER- oder bedingten Ausdrücke.', expression);
    }
  }
  for (const atom of contractAtoms([annotation])) {
    if (!isEquality(atom) || atom.op[0] !== '=') continue;
    const operands = [unwrapContract(atom.left), unwrapContract(atom.right[0])];
    if (operands.every(isSpecGhost) || operands.every(isSpecAllocation)) {
      fail('Die Gleichheitsaussage braucht ein Feld, einen Wert oder einen gebundenen Objektnamen.', atom);
    }
  }
}

export function checkCompactContext(node: AstNode, accept: ValidationAcceptor): void {
  if (!AstUtils.getContainerOfType(node, isVerificationAnnotation)) {
    accept('error', 'Neue Bindungen und Allokationsbeschreibungen sind nur in requires und ensures erlaubt.', {
      node, code: 'INVALID_HEAP_CONTRACT'
    });
  }
}

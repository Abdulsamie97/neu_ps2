/** Übersetzt deklarative Heapverträge ohne Laufzeitaktionen oder künstliche Prädikate. */
import type { AstNode } from 'langium';
import type { Expr, FunctionDeclaration, SpecAllocation, SpecGhost, Variable } from '../../generated/ast.js';
import {
  isAddition, isAnd, isComparison, isEquality, isExponentiation,
  isMultiplication, isNeg, isNot, isOr, isSpecAllocation, isSpecGhost, isVarRef
} from '../../generated/ast.js';
import { contractAtoms, unwrapContract } from '../../verification/contract-syntax.js';

type Environment = Map<Variable, string>;
type Field = { access: string; defined?: string };
type Fact = { text: string; key: string; discarded: string };
export type CompactContracts = { requires: string; ensures: string; cleanup: string[]; environment: Environment };
export type CompactContractContext = {
  globals: Variable[];
  name(variable: Variable): string;
  ghostName(variable: Variable): string;
  field(expression: Expr, render: (value: Expr) => string): Field | undefined;
  allocation(value: SpecAllocation): string;
  leaf(expression: Expr): string;
  fail(message: string, node: AstNode): never;
};

/** Die Nachbedingung kann Bindungen vor ihrer textuellen Verwendung deklarieren. */
export function compileCompactContracts(fn: FunctionDeclaration, context: CompactContractContext): CompactContracts {
  const boundGhosts = new Set<Variable>();
  const compile = (kind: 'requires' | 'ensures', inherited: Environment) => {
    const environment = new Map(inherited);
    const annotations = fn.annotations.filter(annotation => annotation.kind === kind);
    const pending = contractAtoms(annotations);
    const facts: Fact[] = [];
    const clauses: string[] = [];
    const ghostNames = new Map<Variable, string>();
    const bind = (variable: Variable): string => {
      const name = ghostNames.get(variable) ?? context.ghostName(variable);
      ghostNames.set(variable, name);
      environment.set(variable, name);
      boundGhosts.add(variable);
      return `?${name}`;
    };
    const render = (source: Expr): string => {
      const value = unwrapContract(source);
      if (isSpecGhost(value)) {
        const name = environment.get(value);
        if (!name) throw value;
        return name;
      }
      if (isVarRef(value) && value.ref?.ref && environment.has(value.ref.ref)) return environment.get(value.ref.ref)!;
      if (isVarRef(value) && isSpecGhost(value.ref?.ref)) throw value.ref.ref;
      if (isSpecAllocation(value)) context.fail('new_Struct ist kein Wertausdruck, sondern beschreibt einen Allokationsblock.', value);
      if (isNeg(value) || isNot(value)) return `(${isNeg(value) ? '-' : '!'}${render(value.value)})`;
      if (isOr(value) || isAnd(value) || isEquality(value) || isComparison(value) ||
          isAddition(value) || isMultiplication(value) || isExponentiation(value)) {
        let text = render(value.left);
        value.right.forEach((right, index) => {
          const operator = isOr(value) ? '||' : isAnd(value) ? '&&' : value.op[index];
          if (operator === '^' || operator === 'mod') context.fail(`Operator '${operator}' ist im nativen VeriFast-Vertrag nicht verfügbar.`, value);
          text = `(${text} ${operator === '=' ? '==' : operator} ${render(right)})`;
        });
        return text;
      }
      const field = context.field(value, render);
      return field ? field.access : context.leaf(value);
    };
    const remember = (field: Field, value: string) => {
      if (facts.some(fact => fact.key === field.access)) {
        context.fail(`Speicherstelle '${field.access}' wird im selben Vertrag mehrfach beschrieben.`, fn);
      }
      const chunks = [
        ...(field.defined ? [`${field.defined} |-> true`] : []),
        `${field.access} |-> ${value}`
      ];
      const discarded = [
        ...(field.defined ? [`${field.defined} |-> _`] : []), `${field.access} |-> _`
      ].join(' &*& ');
      const fact = { text: chunks.join(' &*& '), key: field.access, discarded };
      facts.push(fact);
      clauses.push(fact.text);
    };
    const ghost = (value: Expr): SpecGhost | undefined => {
      const expression = unwrapContract(value);
      return isSpecGhost(expression) ? expression : isVarRef(expression) && isSpecGhost(expression.ref?.ref) ? expression.ref.ref : undefined;
    };
    const explicitGlobals = new Set(pending.flatMap(atom => {
      if (!isEquality(atom) || atom.op[0] !== '=') return [];
      return [atom.left, ...(isSpecGhost(unwrapContract(atom.left)) ? atom.right : [])].map(unwrapContract).filter(isVarRef)
        .flatMap(reference => reference.ref?.ref && context.globals.includes(reference.ref.ref) ? [reference.ref.ref] : []);
    }));
    for (const variable of context.globals) {
      if (explicitGlobals.has(variable)) continue;
      const name = context.ghostName(variable);
      remember({ access: context.name(variable) }, `?${name}`);
      environment.set(variable, name);
    }
    // Abhängigkeiten entstehen nur durch logische Namen. Kein Quelltext wird umgeschrieben.
    while (pending.length) {
      let progress = false;
      for (let index = 0; index < pending.length;) {
        const atom = pending[index];
        try {
          if (isEquality(atom) && atom.op[0] === '=' && atom.right.length === 1) {
            let left = unwrapContract(atom.left), right = unwrapContract(atom.right[0]);
            if (isSpecAllocation(left)) [left, right] = [right, left];
            if (isSpecAllocation(right)) {
              const target = ghost(left);
              const name = target ? environment.get(target) : render(left);
              if (!name) throw target!;
              const predicate = context.allocation(right);
              const key = `${predicate}(${name})`;
              if (facts.some(fact => fact.key === key)) context.fail('Allokationsblock wird mehrfach verlangt.', atom);
              facts.push({ text: key, key, discarded: key });
              clauses.push(`${name} != 0 &*& ${key}`);
            } else {
              let field = context.field(left, render);
              if (!field && isSpecGhost(left)) {
                const opposite = context.field(right, render);
                if (opposite) { [left, right] = [right, left]; field = opposite; }
              }
              const target = ghost(right);
              if (field) {
                const value = target && !environment.has(target) ? bind(target) : render(right);
                remember(field, value);
                if (isVarRef(left) && left.ref?.ref && context.globals.includes(left.ref.ref)) {
                  environment.set(left.ref.ref, target ? environment.get(target)! : value);
                }
              } else {
                const leftGhost = ghost(left);
                if (leftGhost && !environment.has(leftGhost)) environment.set(leftGhost, render(right));
                else if (target && !environment.has(target)) environment.set(target, render(left));
                else clauses.push(`(${render(left)} == ${render(right)})`);
              }
            }
          } else {
            clauses.push(render(atom));
          }
          pending.splice(index, 1);
          progress = true;
        } catch (unbound) {
          if (!isSpecGhost(unbound)) throw unbound;
          index++;
        }
      }
      if (!progress) context.fail('Logische Namen sind zyklisch oder besitzen keine Bindungsstelle. new_Struct braucht etwa ein zugehöriges Feld oder result.', pending[0]);
    }
    return { text: clauses.map(clause => `(${clause})`).join(' &*& ') || 'true', environment, facts };
  };
  const before = compile('requires', new Map());
  const after = compile('ensures', before.environment);
  // Nicht zurückgegebene Objektrechte werden im Beweis aufgegeben, niemals die globalen Variablen selbst.
  const cleanup = before.facts.filter(fact => !context.globals.some(variable => context.name(variable) === fact.key) &&
      !after.facts.some(next => next.key === fact.key))
    .map(fact => fact.discarded);
  const environment = new Map([...before.environment].filter(([variable]) => boundGhosts.has(variable)));
  return { requires: before.text, ensures: after.text, cleanup, environment };
}

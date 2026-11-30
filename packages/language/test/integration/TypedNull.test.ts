/**
 * @file TypedNull.test.ts
 * @brief Prueft Typinferenz, Scoping und Generierung von `null as Structname`.
 * @author Abdul
 */

import { AstUtils } from 'langium';
import { describe, expect, test } from 'vitest';
import { isNullLiteral, isVarDecl } from '../../src/generated/ast.js';
import { Pseudo2TypeComputer } from '../../src/typing/pseudo2-type-computer.js';
import { VAR_DECL_NO_INIT_WITH_NULL, INCOMPATIBLE_TYPES, DIFFERENT_TYPES_OF_ARRAYLIT_ELEMS } from '../../src/pseudo2-validator.js';
import { generateDirectCProgram } from '../../src/generators/c/c-generator-direct.js';
import { generateCProgram } from '../../src/generators/c/c-generator-core.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { generateGraphvizAst } from '../../src/generators/graphviz/generator-graphviz-ast.js';
import { printExpr } from '../../src/generators/graphviz/pseudo2-printer.js';
import { assertExecResult, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

const edge = 'struct Edge { num v Edge next value() { return v } }';

/** Liefert nur Fehler; unbenutzte Deklarationen duerfen Warnungen erzeugen. */
async function parse(source: string) {
  const result = await parseRuntimeProgram(source);
  return { ...result, errors: (result.document.diagnostics ?? []).filter(diagnostic => diagnostic.severity === 1) };
}

describe('Typisierte Struct-Nullwerte', () => {
  test('fills six slots with null and retains member and method resolution after replacement', async () => {
    await assertExecResult(`${edge}
var E[6] = null as Edge
for i = 1 to 6
    print E[i] == null
E[2] = new Edge
E[2].v = 7
print E[2].value()
print E[2].next == null
var first = null as Edge
print first == null
first = E[2]
print first.v
E[2] = null
print E[2] == null`, 'true true true true true true 7 true true 7 true');
  });

  test('infers scalar, array, literal, function-return and parameter types including forward references', async () => {
    const { model, errors } = await parse(`
var E[6] = null as Edge
var one = null as Edge
var literal = [null as Edge, new Edge]
func empty()
    return null as Edge
var returned = empty()
returned = new Edge
returned.v = 9
func first(A[1..n])
    return A[1].v
print first(E)
${edge}`);
    expect(errors.map(error => error.message)).toEqual([]);
    const types = new Pseudo2TypeComputer();
    const nulls = [...AstUtils.streamAllContents(model)].filter(isNullLiteral);
    expect(nulls).toHaveLength(4);
    for (const literal of nulls) {
      expect(literal.type?.ref?.name).toBe('Edge');
      expect(types.typeFor(literal).asString()).toBe('Edge');
    }
    const variables = model.instructions.filter(isVarDecl);
    expect(variables.map(variable => types.typeFor(variable.initializer!).asString()))
      .toEqual(['Edge', 'Edge', 'Array(Edge)', 'Edge']);
    expect(generateDirectCProgram(model)).toContain('struct Edge * empty(void)');
  });

  test('allows the same reference and plain null while rejecting another struct or a number', async () => {
    for (const value of ['new Edge', 'null', 'null as Edge']) {
      const { errors } = await parse(`${edge}\nvar E[2] = null as Edge\nE[1] = ${value}`);
      expect(errors.map(error => error.message)).toEqual([]);
    }
    for (const value of ['new Other', 'null as Other', '3']) {
      const { errors } = await parse(`${edge}\nstruct Other { num v }\nvar E[2] = null as Edge\nE[1] = ${value}`);
      expect(errors.some(error => error.code === INCOMPATIBLE_TYPES)).toBe(true);
    }
    const mixed = await parse(`${edge}\nstruct Other { num v }\nvar E = [null as Edge, null as Other]`);
    expect(mixed.errors.some(error => error.code === DIFFERENT_TYPES_OF_ARRAYLIT_ELEMS)).toBe(true);
  });

  test('keeps untyped initializers invalid and rejects unknown and non-struct type names', async () => {
    for (const declaration of ['var E[6] = null', 'var first = (null)']) {
      const { errors } = await parse(`${edge}\n${declaration}`);
      expect(errors.some(error => error.code === VAR_DECL_NO_INIT_WITH_NULL)).toBe(true);
    }
    for (const expression of ['null as Missing', 'null as num', 'null as string', 'null as bool', '1 as Edge', 'new Edge as Edge']) {
      const { errors } = await parse(`${edge}\nvar value = ${expression}`);
      expect(errors.length, expression).toBeGreaterThan(0);
    }
    const wrongSymbol = await parse('var Edge = 1\nvar value = null as Edge');
    expect(wrongSymbol.errors.length).toBeGreaterThan(0);
    await assertExecResult('var as = 3\nprint as', '3');
  });

  test('preserves type hints in pretty output and graphs but erases them at runtime', async () => {
    const { model, errors } = await parse(`${edge}\nvar E[6] = (null as Edge)\nprint E[1] == null as Edge`);
    expect(errors.map(error => error.message)).toEqual([]);
    const pretty = generatePrettyPseudo2(model);
    expect(pretty).toContain('null as Edge');
    expect((await parse(pretty)).errors).toEqual([]);
    const literal = [...AstUtils.streamAllContents(model)].find(isNullLiteral)!;
    expect(printExpr(literal)).toBe('null as Edge');
    expect(generateGraphvizAst(model)).toContain('null as Edge');
    expect(generateCProgram(model)).toContain('ps2_null()');
    const direct = generateDirectCProgram(model);
    expect(direct).toContain('struct Edge * * E =');
    expect(direct).toContain('NULL');
    expect(direct).not.toContain('null as Edge');
  });
});

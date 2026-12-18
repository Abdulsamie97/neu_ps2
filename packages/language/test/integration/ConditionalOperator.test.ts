/**
 * @file ConditionalOperator.test.ts
 * @brief Prueft Praezedenz, Typen und die bedingte Auswertung von ?:.
 * @author Abdul
 */
import { AstUtils, EmptyFileSystem } from 'langium';
import { describe, expect, test } from 'vitest';
import { createPseudo2Services } from '../../src/pseudo2-module.js';
import { isConditionalExpr, isVarDecl } from '../../src/generated/ast.js';
import { Pseudo2TypeComputer } from '../../src/typing/pseudo2-type-computer.js';
import { INCOMPATIBLE_TYPES } from '../../src/pseudo2-validator.js';
import { generateCProgram } from '../../src/generators/c/c-generator-core.js';
import { generateDirectCProgram } from '../../src/generators/c/c-generator-direct.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { generateGraphvizAst } from '../../src/generators/graphviz/generator-graphviz-ast.js';
import { printExpr } from '../../src/generators/graphviz/pseudo2-printer.js';
import { parseDebugCondition } from '../../src/runtime/debug-breakpoint.js';
import { collectDebugNames, parseDebugExpression } from '../../src/runtime/debug-expression.js';
import { assertExecResult, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

/** Parst einen Testfall und prueft, dass alle Sprachdienste ihn fehlerfrei akzeptieren. */
async function valid(source: string) {
  const parsed = await parseRuntimeProgram(source);
  expect(parsed.document.parseResult.lexerErrors).toEqual([]);
  expect(parsed.document.parseResult.parserErrors).toEqual([]);
  expect(parsed.document.diagnostics?.filter(item => item.severity === 1).map(item => item.message)).toEqual([]);
  return parsed.model;
}

describe('Ternaerer Operator', () => {
  test('bindet schwaecher als logische, Vergleichs- und Rechenoperatoren', async () => {
    await assertExecResult(`
print false || true && 3 > 2 ? 2 + 3 * 4 : 0
print (false ? 1 : 2) + 3
print false ? 1 : false ? 2 : 3
print true ? false ? 1 : 2 : 3
print (true ? false : true) ? 4 : 5`, '14 5 3 2 5');
  });

  test('bietet den Ausdruck in Argumenten, Arrayindizes, Zuweisungen und Schleifen', async () => {
    await assertExecResult(`
func maximum(a, b)
    return a > b ? a : b
var values = [3, 5]
var value = maximum(values[true ? 1 : 2], 4)
value = false ? 0 : value + 1
print value
print [true ? 7 : 8, 9]
var n = 0
while n < 2 ? true : false
    n += 1
print n`, '5 7,9 2');
  });

  test('wertet die Bedingung einmal und nur den gewaehlten Zweig aus', async () => {
    await assertExecResult(`
var calls = 0
func condition()
    calls += 1
    return true
func fail()
    throw "nicht auswerten"
    return 0
var A = [7]
var n = 0
print condition() ? A[1] : fail()
print true ? 8 : A[99]
print false ? A[99] : 9
var value = false ? n++ : 42
print value
print n
print true ? ++n : 0
print n
print calls
print condition() ? n++ : 0
print n
print n > 0 ? n++ : n
print n`, '7 8 9 42 0 1 1 1 1 2 2 3');
  });

  test('vereinigt String-, Bool-, Array- und Structtypen einschliesslich null', async () => {
    const source = `
struct Edge { num v Edge next value() { return v } }
var text = true ? "ja" : "nein"
var flag = false ? true : false
var items = false ? [0] : [7, 8]
var edge = true ? new Edge : null as Edge
edge.v = 9
var same = true ? edge : null
print text
print flag
print items[2]
print same.value()`;
    const model = await valid(source);
    const types = new Pseudo2TypeComputer();
    expect(model.instructions.filter(isVarDecl).map(node => types.typeFor(node.initializer).asString()))
      .toEqual(['string', 'bool', 'Array(num)', 'Edge', 'Edge']);
    await assertExecResult(source, 'ja false 8 9');
    expect(generateDirectCProgram(model, { runtime: 'implementation' })).toContain('?');
    expect(generateCProgram(model, undefined, { runtime: 'implementation' })).toContain('?');
  });

  test.each(['1 ? 2 : 3', 'true ? 1 : "zwei"', 'false ? [1] : 2', 'true ? null : 1',
    'true ? [1] : [false]', 'true ? new Left : new Right'])('lehnt unpassende Typen ab: %s', async expression => {
    const { document } = await parseRuntimeProgram(`struct Left { num v }\nstruct Right { num v }\nprint ${expression}`);
    expect(document.diagnostics?.some(item => item.severity === 1 && item.code === INCOMPATIBLE_TYPES)).toBe(true);
  });

  test.each(['true ? 1', 'true ? : 2', 'true ? 1 :', 'true : 1', 'true ? 1 : 2 : 3',
    'true ? (true &*& false) : false', 'true ? 3 > 2 > 1 : false'])('lehnt unvollstaendige oder fremde Syntax ab: %s', async expression => {
    const { document } = await parseRuntimeProgram(`print ${expression}`);
    expect(document.parseResult.parserErrors.length + document.parseResult.lexerErrors.length).toBeGreaterThan(0);
  });

  test('erhaelt bedingte Ausdruecke beim Pretty-Print und in allen Graphbeschriftungen', async () => {
    const model = await valid('print true ? 1 : false ? 2 : 3');
    const pretty = generatePrettyPseudo2(model);
    await valid(pretty);
    await assertExecResult(pretty, '1');
    const expressions = [...AstUtils.streamAllContents(model)].filter(isConditionalExpr);
    expect(expressions).toHaveLength(2);
    expect(printExpr(expressions[0])).toContain(' ? ');
    expect(generateGraphvizAst(model)).toContain('ConditionalExpr');
  });

  test('unterstuetzt getrennte VeriFast-Ausdruecke und ihre Spezifikationsprojektion', async () => {
    const model = await valid(`
//@ requires a >= 0 &*& b >= 0
//@ ensures result == (a > b ? a : b)
func maximum(a, b)
    return a > b ? a : b
print maximum(2, 3)`);
    expect(generateDirectCProgram(model)).toContain(' ? a : b');
    expect(generateCProgram(model)).toMatch(/\? ps2_model_int\(a_\d+\) : ps2_model_int\(b_\d+\)/);
  });

  test('bindet Watches und Haltepunktbedingungen mit allen drei Teilausdruecken', () => {
    const parser = createPseudo2Services(EmptyFileSystem).Pseudo2.parser.LangiumParser;
    const parsed = parseDebugExpression('flag ? left : right', parser);
    expect(parsed).not.toHaveProperty('error');
    if ('expression' in parsed) expect([...collectDebugNames(parsed.expression)]).toEqual(['flag', 'left', 'right']);
    expect(parseDebugCondition('flag ? a > 0 : b > 0', parser)).not.toHaveProperty('error');
    expect(parseDebugCondition('flag ? 1 : 2', parser)).toHaveProperty('error');
  });
});

/** Prüft Negation zwischen UND und Gleichheit in allen Ausdrucksausgaben. */
import { runInNewContext } from 'node:vm';
import { AstUtils, EmptyFileSystem } from 'langium';
import { describe, expect, test } from 'vitest';
import { createPseudo2Services } from '../../src/pseudo2-module.js';
import { DEBUG_EXPRESSION_SCRIPT, parseDebugExpression } from '../../src/runtime/debug-expression.js';
import { getDiagnosticMessage } from '../../src/diagnostic-message.js';
import { isAnd, isComparison, isEquality, isNot, isPrintCommand } from '../../src/generated/ast.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { printExpr } from '../../src/generators/graphviz/pseudo2-printer.js';
import { executePseudo2, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

describe('Logische Negation nach Gleichheit und vor UND', () => {
  test.each([
    ['!3 < 4', 'false'], ['!3 > 4', 'true'], ['!!3 < 4', 'true'],
    ['!3 == 4', 'true'], ['!3 != 4', 'false'], ['!true == false', 'true'],
    ['!1 + 2 < 4', 'false'], ['!-2 ^ 2 < 0', 'false'],
    ['!3 < 4 && false', 'false'], ['!3 > 4 || true', 'true'],
    ['!false && true', 'true'], ['!(false && true)', 'true'],
    ['!3 < 4 ? 1 : 2', '2'], ['(!false) == true', 'true']
  ])('wertet %s als %s aus und erhält die Bedeutung beim Drucken', async (expression, expected) => {
    const source = `print ${expression}`;
    expect(await executePseudo2(source)).toBe(expected);
    const { model } = await parseRuntimeProgram(source);
    expect(await executePseudo2(generatePrettyPseudo2(model))).toBe(expected);
    const statement = model.instructions.find(isPrintCommand)!;
    expect(await executePseudo2(`print ${printExpr(statement.param)}`)).toBe(expected);
    const parser = createPseudo2Services(EmptyFileSystem).Pseudo2.parser.LangiumParser;
    const watch = parseDebugExpression(expression, parser);
    if ('error' in watch) throw new Error(watch.error);
    const evaluate = runInNewContext(`${DEBUG_EXPRESSION_SCRIPT}\nevaluateDebugExpression`);
    expect(String(evaluate(watch.expression, new Map(), new Map(), {}))).toBe(expected);
  });

  test('stellt die Bindung im AST dar', async () => {
    const { model } = await parseRuntimeProgram('var x = 3\nprint !x < 4 == true && false');
    const nodes = [...AstUtils.streamAllContents(model)];
    const and = nodes.find(node => isAnd(node) && node.right.length > 0)!;
    expect(isAnd(and) && isNot(and.left)).toBe(true);
    if (!isAnd(and) || !isNot(and.left)) throw new Error('Negation unter UND erwartet.');
    const equality = and.left.value;
    expect(isEquality(equality) && equality.right.length).toBe(1);
    expect(isEquality(equality) && isComparison(equality.left) && equality.left.right.length).toBe(1);
  });

  test.each(['print !3', 'print !"Text"', 'print ![1]', 'print !(1 + 2)'])
    ('verlangt weiterhin bool für die Negation: %s', async source => {
      const { document } = await parseRuntimeProgram(source);
      expect(document.diagnostics?.some(item => item.severity === 1 && getDiagnosticMessage(item).includes("'!' erwartet bool"))).toBe(true);
    });

  test('verwendet dieselbe Bindung in Annotationen', async () => {
    const { model, document } = await parseRuntimeProgram(`//@ requires !x < 4 && !x == 0
//@ ensures !result < 4
func f(x) { return x }
print f(5)`);
    expect(document.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
    const negations = [...AstUtils.streamAllContents(model)].filter(isNot);
    expect(negations).toHaveLength(3);
    for (const not of negations) expect([...AstUtils.streamAllContents(not)].some(node => isComparison(node) && node.right.length > 0 || isEquality(node) && node.right.length > 0)).toBe(true);
    const reparsed = await parseRuntimeProgram(generatePrettyPseudo2(model));
    expect(reparsed.document.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
  });

  test.each(['print true == !false', 'print 1 + !false', 'print -!false'])
    ('verlangt Klammern für eine Negation innerhalb stärker bindender Operatoren: %s', async source => {
      const { document } = await parseRuntimeProgram(source);
      expect(document.parseResult.parserErrors.length).toBeGreaterThan(0);
    });

  test('erhält Kurzschlussauswertung und wertet die negierte Bedingung nur einmal aus', async () => {
    expect(await executePseudo2(`var count = 0
func next() { count += 1 return count }
print !next() < 4 && next() > 0
print count
print !next() > 4 || true
print count`)).toBe('false 1 true 2');
  });
});

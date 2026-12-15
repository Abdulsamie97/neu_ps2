import { runInNewContext } from 'node:vm';
import { AstUtils, EmptyFileSystem } from 'langium';
import { describe, expect, test } from 'vitest';
import { isExponentiation, isNeg, isPrintCommand } from '../../src/generated/ast.js';
import { createPseudo2Services } from '../../src/pseudo2-module.js';
import { getDiagnosticMessage } from '../../src/diagnostic-message.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { printExpr } from '../../src/generators/graphviz/pseudo2-printer.js';
import { generateCProgram } from '../../src/generators/c/c-generator-core.js';
import { generateDirectCProgram } from '../../src/generators/c/c-generator-direct.js';
import { DEBUG_EXPRESSION_SCRIPT, parseDebugExpression } from '../../src/runtime/debug-expression.js';
import { executePseudo2, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

const cases: [string, number][] = [
  ['-2 ^ 2', -4], ['(-2) ^ 2', 4], ['-(2 ^ 2)', -4],
  ['2 ^ 3 ^ 2', 512], ['(2 ^ 3) ^ 2', 64], ['2 ^ (3 ^ 2)', 512],
  ['2 ^ -2', 0.25], ['2 ^ -2 ^ 2', 0.0625], ['-2 ^ -2', -0.25],
  ['(-2) ^ -2', 0.25], ['2 ^ (-2) ^ 2', 16],
  ['- -2 ^ 2', 4], ['- - -2 ^ 2', -4],
  ['2 ^ 0 ^ 0', 2], ['0 ^ 0 ^ 0', 0],
  ['3 * -2 ^ 2', -12], ['-2 ^ 2 * 3', -12],
  ['2 ^ 3 * 2', 16], ['2 * 3 ^ 2', 18], ['-2 ^ 2 + 10', 6]
];

async function valid(source: string) {
  const parsed = await parseRuntimeProgram(source);
  expect(parsed.document.parseResult.lexerErrors).toEqual([]);
  expect(parsed.document.parseResult.parserErrors).toEqual([]);
  expect(parsed.document.diagnostics?.filter(item => item.severity === 1).map(item => item.message)).toEqual([]);
  return parsed.model;
}

describe('Bindung und Rechtsassoziativität der Potenz', () => {
  test.each(cases)('preserves %s = %s in execution, printers and Watches', async (expression, expected) => {
    const source = `print ${expression}`;
    const model = await valid(source);
    const statement = model.instructions[0];
    if (!isPrintCommand(statement)) throw new Error('Expected print.');
    const printed = `print ${printExpr(statement.param)}`;
    for (const program of [source, generatePrettyPseudo2(model), printed]) {
      expect(await executePseudo2(program), program).toBe(String(expected));
    }
    const parser = createPseudo2Services(EmptyFileSystem).Pseudo2.parser.LangiumParser;
    const watch = parseDebugExpression(expression, parser);
    if ('error' in watch) throw new Error(watch.error);
    const evaluate = runInNewContext(`${DEBUG_EXPRESSION_SCRIPT}\nevaluateDebugExpression`);
    expect(evaluate(watch.expression, new Map(), new Map(), {})).toBe(expected);
  });

  test('stores right association and outer minus explicitly in the AST', async () => {
    const model = await valid('print -2 ^ 3 ^ 2');
    const contents = [...AstUtils.streamAllContents(model)];
    const powers = contents.filter(isExponentiation).filter(node => node.right.length > 0);
    expect(powers).toHaveLength(2);
    expect(powers.map(node => node.right.length)).toEqual([1, 1]);
    expect(powers[0].right[0]).toBe(powers[1]);
    const minus = contents.find(isNeg)!;
    expect([...AstUtils.streamAllContents(minus)]).toContain(powers[0]);
  });

  test('keeps prefix/postfix updates and their evaluation order', async () => {
    const source = `var x = 2
print ++x ^ 2
print x++ ^ 2
print - --x ^ 2
print x
print 2 ^ - --x
print x`;
    const model = await valid(source);
    for (const program of [source, generatePrettyPseudo2(model)]) {
      expect(await executePseudo2(program)).toBe('9 9 -9 3 0.25 2');
    }
  });

  test('uses the same grouping in annotations and both C generators', async () => {
    const model = await valid('//@ assert -2 ^ 3 ^ 2 == -512\nprint -2 ^ 3 ^ 2');
    expect(generateCProgram(model, undefined, { runtime: 'implementation' }))
      .toContain('ps2_power(ps2_int(2), ps2_power(ps2_int(3), ps2_int(2)))');
    expect(generateCProgram(model)).toContain('ps2_model_power(2, ps2_model_power(3, 2))');
    const executable = await valid('print -2 ^ 3 ^ 2');
    expect(generateDirectCProgram(executable, { runtime: 'implementation' }))
      .toContain('(-ps2_checked_number(pow(2.0, ps2_checked_number(pow(3.0, 2.0)))))');
    expect(() => generateDirectCProgram(executable)).toThrow();
  });

  test('erhält Potenzen und den bedingten Ausdruck bei der neuen Negationsbindung', async () => {
    expect(await executePseudo2('print !false && -2 ^ 2 < 0\nprint -2 ^ 2 < 0 ? 1 : 0')).toBe('true 1');
    expect(await executePseudo2('var x = 3\nprint !x < 4')).toBe('false');
    const { document } = await parseRuntimeProgram('var x = 3\nprint !x');
    expect(document.diagnostics?.some(item => item.severity === 1 && getDiagnosticMessage(item).includes("'!' erwartet bool"))).toBe(true);
  });
});

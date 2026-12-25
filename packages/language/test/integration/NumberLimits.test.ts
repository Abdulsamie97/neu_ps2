/** Prüft Zahlengrenzen, Rundung und undef in Ausführung, Debugger und Darstellung. */
import { runInNewContext } from 'node:vm';
import { EmptyFileSystem } from 'langium';
import { expect, test } from 'vitest';
import { createPseudo2Services } from '../../src/pseudo2-module.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { generateGraphvizCfgArtifacts } from '../../src/generators/graphviz/generator-graphviz-cfg.js';
import { generateGraphvizAst } from '../../src/generators/graphviz/generator-graphviz-ast.js';
import { DEBUG_EXPRESSION_SCRIPT, collectDebugNames, parseDebugExpression } from '../../src/runtime/debug-expression.js';
import { executePseudo2, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

test('stellt die größte und kleinste endliche Zahl bereit', async () => {
  expect(await executePseudo2('print MAX_Number\nprint Min_Number')).toBe(`${Number.MAX_VALUE} ${-Number.MAX_VALUE}`);
  expect(await executePseudo2(`var high = MAX_Number
var low = Min_Number
print high > 0
print low < 0
print low == -high
print high + low
print high + 1 == high
print 9007199254740992 + 1 == 9007199254740992`)).toBe('true true true 0 true true');
});

test('verwendet Zahlengrenzen in Arrays, Structs, Parametern und Bedingungen', async () => {
  expect(await executePseudo2(`struct Box { num value }
func twice(value) { return value * 2 }
var box = new Box
box.value = Min_Number
var values[2] = MAX_Number
values[2] = box.value
print values[1] == MAX_Number
print values[2] == Min_Number
print twice(values[1]) == undef
print true ? MAX_Number : Min_Number`)).toBe(`true true true ${Number.MAX_VALUE}`);
});

test.each([
  'MAX_Number * 2', 'Min_Number * 2', 'MAX_Number + MAX_Number',
  'Min_Number + Min_Number', 'MAX_Number - Min_Number', '2 ^ 1024',
  'MAX_Number ^ 2', '1 / 0', '0 / 0'
])('liefert für nicht endliche Ergebnisse undef: %s', async expression => {
  expect(await executePseudo2(`print ${expression}\nprint (${expression}) == undef`)).toBe('undef true');
});

test('normalisiert auch zusammengesetzte Zuweisungen und sehr große Literale', async () => {
  const huge = '9'.repeat(400);
  expect(await executePseudo2(`var a = MAX_Number
a *= 2
print a
var b = Min_Number
b += Min_Number
print b
var c = MAX_Number
c /= 0
print c
print ${huge}
var d = ${huge}
print d
var values[1] = ${huge}
print values[1]`)).toBe('undef undef undef undef undef undef');
});

test('behält die Zahlenschreibweise beim Pretty-Print und die Konstanten in Graphen', async () => {
  const source = `func lower() { return Min_Number }\n@assert MAX_Number > 0\nprint lower()\nprint ${'1' + '0'.repeat(308)}\nprint ${'9'.repeat(400)}`;
  const { model, document } = await parseRuntimeProgram(source);
  expect(document.diagnostics).toEqual([]);
  const pretty = generatePrettyPseudo2(model);
  expect(pretty).toContain('MAX_Number');
  expect(pretty).toContain('Min_Number');
  expect(pretty).toContain('9'.repeat(400));
  expect(await executePseudo2(pretty)).toBe(await executePseudo2(source));
  expect(generateGraphvizCfgArtifacts(model)[0].code).toContain('Min_Number');
  expect(generateGraphvizAst(model)).toContain('MAX_Number');
});

test.each(['var MAX_Number = 1', 'Min_Number = 0', 'MAX_Number++', 'var value = MAX_Number\nvalue = "Text"'])('schützt Namen und num-Typ: %s', async source => {
  const { document } = await parseRuntimeProgram(source);
  expect(document.diagnostics?.some(item => item.severity === 1)).toBe(true);
});

test('wertet die Konstanten auch in Watches und Haltepunktbedingungen aus', () => {
  const parser = createPseudo2Services(EmptyFileSystem).Pseudo2.parser.LangiumParser;
  const evaluate = runInNewContext(`${DEBUG_EXPRESSION_SCRIPT}\nevaluateDebugExpression`);
  for (const [source, expected] of [
    ['MAX_Number', Number.MAX_VALUE], ['Min_Number', -Number.MAX_VALUE],
    ['MAX_Number * 2', undefined], ['Min_Number * 2', undefined],
    ['MAX_Number * 2 == undef', true], ['MAX_Number + 1 == MAX_Number', true]
  ] as const) {
    const result = parseDebugExpression(source, parser);
    if ('error' in result) throw Error(result.error);
    expect(collectDebugNames(result.expression).size).toBe(0);
    expect(evaluate(result.expression, new Map(), new Map(), {})).toBe(expected);
  }
});

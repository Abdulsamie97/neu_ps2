/** Prüft ausführbare Assertions, ihre Typen und die Abgrenzung zu Beweisannotationen. */
import { runInNewContext } from 'node:vm';
import { expect, test } from 'vitest';
import { isAssertCommand } from '../../src/generated/ast.js';
import { generateProgram } from '../../src/generators/javascript/generator-core.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { generateGraphvizCfgArtifacts } from '../../src/generators/graphviz/generator-graphviz-cfg.js';
import { printInstruction } from '../../src/generators/graphviz/pseudo2-printer.js';
import { executePseudo2, generateRuntimeCode, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

test.each(['assert seven()==7', 'assert (seven()==7)'])('akzeptiert %s ohne besondere Aufrufsyntax', async statement => {
  expect(await executePseudo2(`func seven() { return 7 }\n${statement}\nprint "ok"`)).toBe('ok');
});

test('wertet Aufrufe, Methoden und Updates nur einmal und mit Kurzschluss aus', async () => {
  expect(await executePseudo2(`var calls = 0
func seven()
    calls += 1
    return 7
assert seven()==7
assert calls==1
assert true || seven()==0
assert false ? seven()==0 : true
struct Item
    num key
    check()
        assert key==7
        return true
var item = new Item
item.key = 7
assert item.check()
var n = 0
assert ++n==1
assert n++==1
print calls
print n`)).toBe('1 2');
});

test.each(['false', 'seven()==8', 'undef as bool'])('wirft eine Exception für %s und beendet die Ausführung', async condition => {
  const code = await generateRuntimeCode(`func seven() { return 7 }\nprint "vorher"\nassert ${condition}\nprint "nachher"`);
  const output: string[] = [];
  let error: unknown;
  try { runInNewContext(code, { console: { log: (value: string) => output.push(value) } }); }
  catch (failure) { error = failure; }
  expect(error).toMatchObject({ name: 'AssertionError', message: 'Assertion fehlgeschlagen (Zeile 3).' });
  expect(output).toEqual(['vorher']);
});

test.each(['1', '"ja"', '[1]', 'null as Item'])('lehnt eine nicht boolesche Bedingung ab: %s', async expression => {
  const { document } = await parseRuntimeProgram(`struct Item { num key }\nassert ${expression}`);
  expect(document.diagnostics?.some(item => item.severity === 1 && String(item.message).includes('assert-Bedingung'))).toBe(true);
});

test.each(['assert', 'assert 3>2>1', 'assert true &*& true', 'assert ?old', 'assert true = false'])('lehnt ungültige Syntax ab: %s', async source => {
  const { document } = await parseRuntimeProgram(source);
  expect(document.diagnostics?.some(item => item.severity === 1)).toBe(true);
});

test('lässt reine @assert-Annotationen weiterhin ohne JavaScript-Laufzeitwirkung', async () => {
  expect(await executePseudo2('@assert false\nprint 1')).toBe('1');
});

test('erhält Assertions beim Pretty-Print und in Graphen', async () => {
  const { document, model } = await parseRuntimeProgram('func check(value)\n    assert value>0\n    return value\nprint check(7)');
  expect(document.diagnostics).toEqual([]);
  const pretty = generatePrettyPseudo2(model);
  expect(pretty).toContain('assert ');
  expect(await executePseudo2(pretty)).toBe('7');
  const graph = generateGraphvizCfgArtifacts(model)[0].code;
  expect(graph).toContain('assert');
  expect(graph).toContain('red');
  expect(generateProgram(model)).toContain('__ps2_assert(');
  const fn = model.instructions[0];
  if (fn.$type !== 'FunctionDeclaration') throw Error('Funktion erwartet.');
  const assertion = fn.body.instructions.find(isAssertCommand)!;
  expect(printInstruction(assertion)).toContain('assert');
});

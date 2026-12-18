/** Prüft undef, die Struct-Nullgrenze und nichtleere Arrayparameter. */
import { describe, expect, test } from 'vitest';
import { executePseudo2, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { generateCProgram } from '../../src/generators/c/c-generator-core.js';
import { generateDirectCProgram } from '../../src/generators/c/c-generator-direct.js';

describe('undef und Arrayparameter', () => {
  test.each([
    ['var a = undef as num\nprint a\na = 4\nprint a', 'undef 4'],
    ['var a = undef as bool\nprint a\na = true\nprint a', 'undef true'],
    ['var a = undef as string\nprint a\na = "Text"\nprint a', 'undef Text'],
    ['func unset(value) { return value == undef }\nvar a = undef as num\nprint unset(a)', 'true'],
    ['var a = [undef as num]\nprint a[1] == undef\na = [1]\nprint a[1]', 'true 1'],
    ['print 5 / 0\nprint 0 / 0\nprint 5 mod 0\nprint (5 / 0) + 2\nprint (5 / 0) == undef', 'undef undef undef undef true'],
    ['var a = 5\na /= 0\nprint a\na = 2\nprint a', 'undef 2'],
    ['var a = undef as num\nprint -a\nprint a++\nprint ++a', 'undef undef undef'],
    ['struct Edge { num v Edge next bool active string label num[] data }\nvar e = new Edge\nprint e.v\nprint e.active\nprint e.label\nprint e.data[1] == undef\nprint e.next == null', 'undef undef undef true true'],
    ['var A[2] = undef as num\nprint A[1] == undef\nA[1] = 3\nprint A[1]', 'true 3'],
    ['func size(A[1..n]) { return n }\nvar A = [1, 2]\nprint size(A)', '2'],
    ['func size(A[1..n]) { return n }\nvar A[1] = 0\nA = [7]\nprint size(A)', '1']
  ])('wertet aus und erhält den Typ beim Pretty Print: %s', async (source, output) => {
    expect(await executePseudo2(source)).toBe(output);
    const { model } = await parseRuntimeProgram(source);
    expect(await executePseudo2(generatePrettyPseudo2(model))).toBe(output);
  });

  test.each([
    'struct Edge { num v }\nvar a = undef as Edge',
    'struct Edge { num v }\nvar a = new Edge\na = undef',
    'struct Edge { num v }\nvar a = new Edge\nprint a == undef',
    'struct Edge { num v }\nvar a = true ? undef : new Edge',
    'struct Edge { num v }\nvar a = [new Edge, undef]',
    'var a = undef',
    'func f() { return undef }',
    'var a = undef as num\na = "Text"',
    'var a = 1\na = null',
    'var a = "Text"\nprint a == null',
    'struct Box { num v }\nvar b = new Box\nprint b.v == null',
    'var a = [1]\nprint a == null',
    'func f(A[1..n]) { print n }\nvar a[0] = 0\nf(a)',
    'func f(A[1..n]) { print n }\nf([])',
    'func f(A[0..n]) { print n }'
  ])('lehnt ungültige Verwendung ab: %s', async source => {
    const { document } = await parseRuntimeProgram(source);
    expect(document.parseResult.parserErrors).toEqual([]);
    expect(document.diagnostics?.some(item => item.severity === 1)).toBe(true);
  });

  test('prüft dynamisch entstandene leere Arrays beim Aufruf', async () => {
    await expect(executePseudo2('func empty(size) { var A[size] = 0 return A }\nfunc f(A[1..n]) { print n }\nvar A = empty(0)\nf(A)')).rejects.toThrow('mindestens ein Element');
  });

  test('verwendet undef nicht stillschweigend als false', async () => {
    await expect(executePseudo2('var b = undef as bool\nif b { print 1 }')).rejects.toThrow('definierten bool');
  });

  test('erzeugt passende Runtime-C-Werte und lehnt im Direct-C-Modus einen falschen Ersatz ab', async () => {
    const { model } = await parseRuntimeProgram('var a = undef as num\nprint a');
    expect(generateCProgram(model, undefined, { runtime: 'implementation' })).toContain('ps2_undefined()');
    expect(() => generateDirectCProgram(model)).toThrow('optionales Wertmodell');
  });

  test('stellt die Mindestlänge in beiden C-Vorbedingungen dar', async () => {
    const { model } = await parseRuntimeProgram('func f(A[1..n]) { return A[1] }\nvar A = [7]\nprint f(A)');
    expect(generateCProgram(model)).toContain('1 <= length(__ps2_array_requires_');
    expect(generateCProgram(model, undefined, { runtime: 'implementation' }))
      .toMatch(/n_\d+ = ps2_int\(ps2_array_length\(A_\d+\)\);/);
    expect(generateDirectCProgram(model)).toMatch(/1 <= .*\.length/);
  });

  test.each([
    'func f() { return 8 mod 3 }',
    'func f() { var a = 8 a /= 2 return a }'
  ])('wählt für abgesicherte Rechenverträge den mitgelieferten SMT-Beweiser: %s', async source => {
    const { model } = await parseRuntimeProgram(source);
    expect(generateCProgram(model)).toContain('//verifast_options{prover:Z3v4.5}');
    expect(generateCProgram(model, undefined, { runtime: 'implementation' })).not.toContain('verifast_options');
  });
});

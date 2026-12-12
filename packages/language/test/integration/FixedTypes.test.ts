/** Prüft verpflichtende Initialwerte und unveränderliche Variablen- und Elementtypen. */
import { describe, expect, test } from 'vitest';
import { getDiagnosticMessage } from '../../src/diagnostic-message.js';
import { ARRAY_ELEMENT_TYPE_REQUIRED, INCOMPATIBLE_TYPES, DIFFERENT_TYPES_OF_ARRAYLIT_ELEMS } from '../../src/pseudo2-validator.js';
import { executePseudo2, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

describe('Feste Typen ab der Deklaration', () => {
  test.each(['var a', 'var arr[4]', 'func f() { var a }', 'var arr[4]\narr[1] = 3\narr[2] = "jo"'])
    ('lehnt fehlende Initialwerte direkt beim Parsen ab: %s', async source => {
      const { document } = await parseRuntimeProgram(source);
      expect(document.parseResult.parserErrors.length).toBeGreaterThan(0);
      expect(document.parseResult.parserErrors.some(error => error.message.includes('Initialwert'))).toBe(true);
    });

  test.each([
    'var a = 10\na = "bla"',
    'var a = "Text"\na = false',
    'var a = true\na = 1',
    'var a = 10\na = [10]',
    'var a[4] = 0\na[2] = "jo"',
    'var a = [1, 2]\na = ["jo"]',
    'var a = [[1], [2]]\na[1][1] = false',
    'var a = [[1], [2]]\na[1] = ["jo"]',
    'var a = [1]\nvar alias = a\nalias[1] = "jo"',
    'func identity(p) { return p }\nvar a = identity(10)\na = "bla"',
    'func identity(p) { return p }\nvar a = identity(10)\nvar b = identity("Text")\na = b',
    'struct Box { identity(p) { return p } }\nvar box = new Box\nvar a = box.identity(10)\na = "bla"',
    'struct A { num x }\nstruct B { num x }\nvar a = new A\na = new B',
    'struct A { num x }\nstruct B { num x }\nvar a[2] = null as A\na[1] = new B',
    'func f(p) { var a = p a = "bla" }\nf(10)\nf("Text")',
    'func f(A[1..n]) { A[1] = "bla" }\nvar a = [1]\nvar b = ["Text"]\nf(a)\nf(b)',
    'func f(p) { var a = p a += "bla" }\nf(10)\nf("Text")',
    'func f(p) { var a = p a = "bla" }\nfunc g(p) { f(p) }\ng(10)\ng("Text")',
    'func f(p) { p++ }\nf(10)\nf("Text")',
    'func f(p, choose) { if choose { return p } else { return "Text" } }\nvar a = f(10, true)\nvar b = f("Text", true)\na = 20',
    'func identity(p) { return p }\nvar a = [[], [identity(1)]]\na[1] = ["Text"]',
    'func size(A[1..n]) { return n }\nvar a = size([1, 2])\na = "Text"',
    'func f(A[1..n]) { var a = n a = "Text" }\nf([1, 2])'
  ])('lehnt einen Typwechsel ab: %s', async source => {
    const { document } = await parseRuntimeProgram(source);
    expect(document.parseResult.parserErrors).toEqual([]);
    expect(document.diagnostics?.some(error => error.severity === 1 && error.code === INCOMPATIBLE_TYPES)).toBe(true);
  });

  test.each([
    'var a = [1, "jo"]',
    'var a = [true, 1]',
    'var a = [[], [1], ["jo"]]',
    'struct A { num x }\nstruct B { num x }\nvar a = [null, new A, new B]',
    'var a = [null, 1]',
    'func identity(p) { return p }\nvar a = [identity(1), "jo"]'
  ])('lehnt gemischte Elementtypen ab: %s', async source => {
    const { document } = await parseRuntimeProgram(source);
    expect(document.parseResult.parserErrors).toEqual([]);
    expect(document.diagnostics?.some(error => error.severity === 1 && error.code === DIFFERENT_TYPES_OF_ARRAYLIT_ELEMS)).toBe(true);
  });

  test.each([
    'var a = [null]', 'var a = [[], []]',
    'func empty() { return [] }\nvar a = empty()',
    'func empty() { return [null] }\nvar a = empty()'
  ])('verlangt einen bestimmbaren Elementtyp: %s', async source => {
    const { document } = await parseRuntimeProgram(source);
    expect(document.diagnostics?.some(error => error.code === ARRAY_ELEMENT_TYPE_REQUIRED)).toBe(true);
  });

  test('lehnt auch einen indirekten untypisierten Nullwert ab', async () => {
    const { document } = await parseRuntimeProgram('func empty() { return null }\nvar a = empty()');
    expect(document.diagnostics?.some(error => error.severity === 1 && getDiagnosticMessage(error).includes('Structtyp'))).toBe(true);
  });

  test('vergleicht alle konkreten Rückgabetypen auch nach einem Nullwert', async () => {
    const { document } = await parseRuntimeProgram(`struct A { num x }
struct B { num x }
func f(n) { if n == 0 { return null } if n == 1 { return new A } return new B }
var a = f(1)`);
    expect(document.diagnostics?.some(error => error.code === 'DIFFERENT_TYPES_OF_RETURNS')).toBe(true);
  });

  test.each([
    ['var a = 1\na = 2\nprint a', '2'],
    ['var a[4] = 0\na[2] = 3\nprint a[2]', '3'],
    ['func size(A[1..n]) { return n }\nvar a[0] = 0\nprint size(a)', '0'],
    ['var a = [[], [1]]\na[1] = [2]\nprint a[1][1]', '2'],
    ['func identity(p) { return p }\nvar a = identity(1)\nvar b = identity("Text")\na = 2\nb = "Hallo"\nprint a\nprint b', '2 Hallo'],
    ['func f(p) { var a = p a = p return a }\nprint f(1)\nprint f("Text")', '1 Text'],
    ['func f(A[1..n]) { var copy = A return copy[1] }\nvar a = [1]\nvar b = ["Text"]\nprint f(a)\nprint f(b)', '1 Text'],
    ['func f(p) { return p }\nfunc g(p) { var a = f(p) a = p return a }\nprint g(1)\nprint g("Text")', '1 Text'],
    ['struct Edge { num v Edge next }\nvar E[2] = null as Edge\nE[1] = new Edge\nE[1].v = 7\nE[1] = null\nprint E[1] == null', 'true'],
    ['struct Edge { num v }\nvar E = [null, new Edge]\nE[1] = new Edge\nE[1].v = 7\nprint E[1].v', '7'],
    ['func f(A[1..n]) { for i = 1 to n { print A[i] } }\nvar a = [1, 2]\nf(a)', '1 2']
  ])('erhält gültige Initialisierung und Zuweisung: %s', async (source, expected) => {
    expect(await executePseudo2(source)).toBe(expected);
  });

  test('meldet den Initialtyp verständlich an der falschen Zuweisung', async () => {
    const { document } = await parseRuntimeProgram('var a = 10\na = "bla"');
    const error = document.diagnostics?.find(item => item.code === INCOMPATIBLE_TYPES);
    expect(error?.range.start.line).toBe(1);
    expect(getDiagnosticMessage(error!)).toContain('Initialwert');
  });
});

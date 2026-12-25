/** Prüft Bindungssichtbarkeit und die unveränderte Laufzeit kompakter Heapverträge. */
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { directCFileName, generateDirectCProgram } from '../../src/generators/c/c-generator-direct.js';
import { generateCProgram } from '../../src/generators/c/c-generator-core.js';
import { generatePrettyPseudo2 } from '../../src/generators/pretty/generator-pretty.js';
import { executePseudo2, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

const source = readFileSync(new URL('../../../../examples/verifast/valid_stack_compact.pseudo2', import.meta.url), 'utf8');
const globalStack = readFileSync(new URL('../../../../examples/verifast/valid_stack_compact_global.pseudo2', import.meta.url), 'utf8');

test('erhält Bindungen beim Pretty-Print und unterstützt globale Zeiger', async () => {
  for (const text of [source, globalStack]) {
    const { document, model } = await parseRuntimeProgram(text);
    expect(document.parseResult.parserErrors).toEqual([]);
    expect(document.diagnostics).toEqual([]);
    const pretty = generatePrettyPseudo2(model);
    expect(pretty).toContain('new_List');
    expect(pretty).toContain('?');
    expect(await executePseudo2(pretty)).toBe('30 20 10');
    expect(generateDirectCProgram(model)).not.toContain('predicate ps2_owned_');
    expect(directCFileName(model, 'stack.direct.c')).toBe(text === globalStack ? 'ps2_module_stack_direct.c' : 'stack.direct.c');
    if (text === globalStack) {
      expect(directCFileName(model, 'ps2_module_stack_direct.c')).toBe('ps2_module_stack_direct.c');
      for (const moduleName of ['stack.direct.c', 'main.c']) {
        expect(() => generateDirectCProgram(model, { moduleName })).toThrow('directCFileName');
      }
    }
  }
});

test('führt kompakte Verträge nicht als Programmcode aus', async () => {
  const { document, model } = await parseRuntimeProgram(source);
  expect(document.parseResult.parserErrors).toEqual([]);
  expect(document.diagnostics).toEqual([]);
  expect(await executePseudo2(source)).toBe('30 20 10');
  const code = generateDirectCProgram(model);
  expect(code).toContain('malloc_block_List(');
  expect(code).toContain('//@ leak ');
  expect(code).not.toContain('predicate ps2_owned_');
  expect(code).not.toMatch(/\bfree\s*\(/);
  expect(() => generateCProgram(model)).toThrow('C-Direkt');
});

test.each([
  ['unbekannter Struct', source.replace('new_List && result', 'new_Missing && result'), 'Unbekannter Struct'],
  ['doppelte Bindung', source.replace('created.key=k', 'created.key=?created'), 'mehrfach gebunden'],
  ['unbekanntes Feld', source.replace('vnhead.key=k', 'vnhead.missing=k'), 'missing'],
  ['ungebundener Name', source.replace('vnhead.next=vohead', 'vnhead.next=unknownHead'), 'unknownHead'],
  ['Bindung in anderem Vertrag', source.replace('created.key=k', 'created.key=vovalue'), 'vovalue'],
  ['Bindung unter ODER', source.replace('s!=null && s.head=?vohead', 's!=null || s.head=?vohead'), 'ODER'],
  ['falscher Feldtyp', source.replace('vnhead.key=k', 'vnhead.key=true'), 'Typ'],
  ['falscher Allokationstyp', source.replace('?vnhead=new_List', '?vnhead=new_Stack'), 'key'],
  ['Namensschreibweise', source.replace('vnhead.next=vohead', 'vnhead.next=Vohead'), 'Vohead'],
  ['Bindung an Parameter', source.replace('s.head=?vohead', 's.head=?vohead && k=?captured'), 'globale Variable'],
  ['Mischung mit Strings', source.replace('@requires true', '@requires "true"'), 'Annotationsstrings'],
  ['result in Vorbedingung', source.replace('s.head=?vohead', 's.head=?vohead && result=1'), 'nur in ensures']
])('meldet %s', async (_name, text, message) => {
  const { document } = await parseRuntimeProgram(text);
  expect(document.parseResult.parserErrors).toEqual([]);
  expect(document.diagnostics?.filter(item => item.severity === 1).map(item => item.message).join('\n')).toContain(message);
});

test('logische Namen sind außerhalb von Annotationen nicht sichtbar', async () => {
  const { document } = await parseRuntimeProgram(source + '\nprint vohead');
  expect(document.diagnostics?.some(item => item.severity === 1 && String(item.message).includes('vohead'))).toBe(true);
});

test('new_-Bezeichner bleiben im normalen Programm erlaubt', async () => {
  expect(await executePseudo2('var new_List = 7\nprint new_List')).toBe('7');
});

test('ein allein beschriebenes Objekt braucht eine konkrete Bindungsstelle', async () => {
  const { model } = await parseRuntimeProgram('struct Item { num key }\n@ensures ?item=new_Item\nfunc make() { return new Item }');
  expect(() => generateDirectCProgram(model)).toThrow('Bindungsstelle');
});

test('ersetzt keine String-Inhaltsvergleiche durch Zeigervergleiche', async () => {
  const { model, document } = await parseRuntimeProgram('@requires value=value\n@ensures result != "same"\nfunc identity(value) { return value }\nprint identity("same")');
  expect(document.diagnostics).toEqual([]);
  expect(() => generateDirectCProgram(model)).toThrow('String-Inhaltsverträge');
});

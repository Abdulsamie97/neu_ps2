/** Prüft explizite native Struct-Verträge ohne vorzeitiges Aufgeben erreichbarer Knoten. */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { generateDirectCProgram } from '../../src/generators/c/c-generator-direct.js';
import { executePseudo2, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';

const stack = readFileSync(new URL('../../../../examples/verifast/valid_stack_leak.pseudo2', import.meta.url), 'utf8');

describe('Native Struct-Verträge in C-Direkt', () => {
  test('behält die ausführbare Stack-Logik ohne free bei', async () => {
    expect(await executePseudo2(stack)).toBe('30 20 10');
  });

  test('bündelt initialisierte direkte Felder und den Speicherblock in präzisen Prädikaten', async () => {
    const { model, document } = await parseRuntimeProgram(stack);
    expect(document.diagnostics).toEqual([]);
    const code = generateDirectCProgram(model);
    expect(code).toContain('predicate ps2_owned_Node(struct Node *p; int ps2_value, struct Node * ps2_next)');
    expect(code).toContain('predicate ps2_owned_Stack(struct Stack *p; struct Node * ps2_head)');
    expect(code).toContain('result != 0 &*& result->ps2_value_defined_0');
    expect(code.match(/\/\/@ leak /g)).toHaveLength(2);
    expect(code).toContain('//@ leak (ps2_owned_Node(h, value, next));');
    expect(code).toContain('//@ leak (ps2_owned_Stack(s, 0));');
    expect(code).not.toContain('ps2_discard_');
    expect(code).not.toMatch(/\bfree\s*\(/);
    expect(code).not.toContain('ps2_text_');
  });

  test.each(['true', '"true"'])('erhält automatische Verträge ohne explizites Besitzprädikat: %s', async condition => {
    const { model } = await parseRuntimeProgram(`struct Box { num value }
//@ requires ${condition}
//@ ensures ${condition}
func demo()
    var p = new Box
    p.value = 5
demo()`);
    const code = generateDirectCProgram(model);
    expect(code).toContain('//@ leak p->');
    expect(code).not.toContain('predicate ps2_owned_Box');
  });

  test.each([
    '//@ requires "ps2_owned_Box(p, ?value)"\n//@ ensures true',
    '//@ ensures "ps2_owned_Box(p, 5)"'
  ])('weist unvollständige oder gemischte native Besitzverträge zurück', async annotations => {
    const { model } = await parseRuntimeProgram(`struct Box { num value }
${annotations}
func set(p)
    p.value = 5
var box = new Box
set(box)`);
    expect(() => generateDirectCProgram(model)).toThrow('requires und ensures vollständig als native Annotationsstrings');
  });
});

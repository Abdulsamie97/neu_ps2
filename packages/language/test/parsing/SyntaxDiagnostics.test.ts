/**
 * @file SyntaxDiagnostics.test.ts
 * @brief Prueft kompakte, kontextbezogene Meldungen statt VeriFast-Tokenlisten.
 * @author Abdul
 */
import { EmptyFileSystem } from 'langium';
import { describe, expect, test } from 'vitest';
import { createPseudo2Services } from '../../src/pseudo2-module.js';

const parser = createPseudo2Services(EmptyFileSystem).Pseudo2.parser.LangiumParser;

describe('student-friendly parser diagnostics', () => {
  test.each(['var value =', 'var B = [1,2]\nprint squares(B[)', 'if\n    print 1'])('does not expose specification alternatives: %s', source => {
    const errors = parser.parse(source).parserErrors;
    expect(errors.length).toBeGreaterThan(0);
    for (const error of errors) {
      expect(error.message).not.toMatch(/vf_|INT_MAX|INT_MIN|result|undefined|Expecting one of/);
      expect(error.message.length).toBeLessThan(180);
    }
  });
  test('explains missing expressions and end of file', () => {
    expect(parser.parse('var value =').parserErrors[0].message).toBe('Ausdruck erwartet. Gefunden: Dateiende.');
  });
  test('mentions the missing delimiter without losing the unexpected token', () => {
    const error = parser.parse('var B = [1,2)\n').parserErrors[0];
    expect(error.message).toContain('"]" erwartet');
    expect(error.message).toContain('")"');
  });
  test('explains missing blocks and identifiers', () => {
    expect(parser.parse('func f()\n').parserErrors[0].message).toContain('Block');
    expect(parser.parse('struct Item\n    num').parserErrors[0].message).toContain('Bezeichner erwartet');
  });
});

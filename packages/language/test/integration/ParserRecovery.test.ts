/** Prüft schnelle Fehlerpfade während der Eingabe von Aufrufen und Ausdrücken. */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { EmptyFileSystem, URI } from 'langium';
import { createPseudo2Services } from '../../src/pseudo2-module.js';
import { executePseudo2Raw } from '../helpers/runtime-test-utils.js';

const prefix = `var a[3]=5

func printArray(A[1..n])
    for i=1 to n
        print A[i] end=" "
    print " "

`;
const program = `${prefix}printArray(a)

var b=a
printArray(b)

b[1]=7
printArray(a)
printArray(b)`;
let services: ReturnType<typeof createPseudo2Services>;
let documentCounter = 0;

beforeAll(() => { services = createPseudo2Services(EmptyFileSystem); });

describe('Fehlerbehandlung bei unvollständigen Eingaben', () => {
  test.each([
    `${prefix}printArray(`,
    `${prefix}printArray(a`,
    `${prefix}printArray(a,`,
    `${prefix}printArray(\n`,
    `${prefix}printArray(5 +`,
    `${prefix}printArray(a)\nvar b=a\nprintArray(`,
    'func f(a, b) { return a + b }\nprint f(1,',
    'struct Item { show(x) { print x } }\nvar item = new Item\nitem.show(',
    'print (',
    'var a = [1,',
    'print true ? 1 :',
    '//@ requires ('
  ])('prüft und vervollständigt den Zwischenstand: %s', async source => {
    const messages = vi.spyOn(services.Pseudo2.parser.ParserErrorMessageProvider, 'buildNoViableAltMessage');
    const uri = URI.parse(`memory:/parser-recovery-${documentCounter++}.pseudo2`);
    try {
      const start = performance.now();
      const document = services.shared.workspace.LangiumDocumentFactory.fromString(source, uri);
      await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
      await services.Pseudo2.lsp.CompletionProvider!.getCompletion(document, {
        textDocument: { uri: uri.toString() }, position: document.textDocument.positionAt(source.length)
      });
      expect(document.parseResult.parserErrors.length).toBeGreaterThan(0);
      // Erkennt die frühere, mehrere Sekunden lange Blockade auch ohne Browser.
      expect(performance.now() - start).toBeLessThan(2000);
      for (const [options] of messages.mock.calls) {
        expect(options.expectedPathsPerAlt.flat().every(path => path.length <= 1)).toBe(true);
      }
    } finally {
      messages.mockRestore();
      services.shared.workspace.IndexManager.remove(uri);
      services.shared.workspace.LangiumDocuments.deleteDocument(uri);
    }
  });

  test('behält nach fehlerhaften Eingaben die Aufruferkennung und Parametervorschläge', async () => {
    const source = `${prefix}var b = a\nprintArray(b`;
    const uri = URI.parse('memory:/parser-recovery-arguments.pseudo2');
    const document = services.shared.workspace.LangiumDocumentFactory.fromString(source, uri);
    await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
    const completion = await services.Pseudo2.lsp.CompletionProvider!.getCompletion(document, {
      textDocument: { uri: uri.toString() }, position: document.textDocument.positionAt(source.length)
    });
    expect(completion?.items.map(item => item.label)).toContain('b');
    const complete = services.shared.workspace.LangiumDocumentFactory.fromString(program, URI.parse('memory:/parser-recovery-complete.pseudo2'));
    await services.shared.workspace.DocumentBuilder.build([complete], { validation: true });
    expect(complete.diagnostics?.filter(item => item.severity === 1)).toEqual([]);
  });

  test('führt das vollständige Programm mit gemeinsam verwendeten Arrays unverändert aus', async () => {
    expect(await executePseudo2Raw(program)).toBe('5 5 5  \n5 5 5  \n7 5 5  \n7 5 5  \n');
  });
});

/** Prüft vorhandene, nichtleere Arrays mit optionalen primitiven Elementen. */
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';
import { executePseudo2, parseRuntimeProgram } from '../helpers/runtime-test-utils.js';
import { OBSERVABLE_ARRAY_RUNTIME } from '../../src/runtime/ObservableArray.js';
import { PSEUDO2_RUNTIME_HELPERS } from '../../src/runtime/RuntimeHelpers.js';
import { generateProgram } from '../../src/generators/javascript/generator-core.js';
import { Pseudo2GeneratorContext } from '../../src/generators/javascript/generator-context.js';
import { OBSERVED_WORKER_SCRIPT, type ObservedExecutionResult } from '../../src/runtime/variable-inspector.js';

describe('Nichtleere Arrays ohne undef-Referenz', () => {
  test.each([
    'var a = [1]\na = undef',
    'var a = [1]\nvar alias = a\nalias = undef',
    'var a = undef as num[]',
    'struct Edge { num v }\nvar a = undef as Edge[]',
    'struct Box { num[] data }\nvar b = new Box\nb.data = undef',
    'var a = [[1]]\na[1] = undef',
    'var a = [[1], undef]',
    'var a = [undef, [1]]',
    'var a = true ? [1] : undef',
    'var a = true ? undef : [1]',
    'var a = [1]\nprint a == undef',
    'func printArray(a[1..n]) { print a }\nprintArray(undef)',
    'func clear(a[1..n]) { a = undef }\nclear([1])',
    'func clear(a[1..n]) { a[1] = undef }\nclear([[1]])',
    'func rows(a[1..n]) { return [a, undef] }\nvar b = rows([1])',
    'func printArray(a[1..n]) { print a }\nvar a = [1]\na = undef\nprintArray(a)',
    'var a = []',
    'var a = [1]\na = []',
    'var a = [[1], []]',
    'func empty() { return [] }',
    'print []',
    'print true ? [1] : []',
    'var a[0] = 1',
    'var a[-1] = 1'
  ])('weist ungültige Arrays zurück: %s', async source => {
    const { document } = await parseRuntimeProgram(source);
    expect(document.parseResult.parserErrors).toEqual([]);
    expect(document.diagnostics?.some(diagnostic => diagnostic.severity === 1)).toBe(true);
  });

  test.each([
    ['var a[4] = undef as num\na[2] = 7\nprint a[1] == undef\nprint a[2]', 'true 7'],
    ['var a = [1, undef]\na[1] = undef\nprint a[1] == undef\nprint a[2] == undef', 'true true'],
    ['var a = [undef as bool]\na[1] = true\nprint a[1]', 'true'],
    ['var a = ["Text"]\na[1] = undef\nprint a[1] == undef', 'true'],
    ['func clear(a[1..n]) { a[1] = undef }\nvar a = [7]\nclear(a)\nprint a[1] == undef', 'true'],
    ['var a = [[1]]\na[1][1] = undef\nprint a[1][1] == undef', 'true'],
    ['struct Edge { num v }\nvar edges[2] = null as Edge\nprint edges[1] == null', 'true'],
    ['struct Box { num[] data bool[] flags string[][] names }\nvar b = new Box\nprint b.data[1] == undef\nprint b.flags[1] == undef\nprint b.names[1][1] == undef\nb.data[1] = 7\nprint b.data[1]', 'true true true 7'],
    ['struct Edge { num v Edge[] children }\nvar e = new Edge\nprint e.children[1] == null', 'true'],
    ['struct Box { num[] data }\nvar a = new Box\nvar b = new Box\na.data[1] = 3\nprint b.data[1] == undef', 'true'],
    ['struct Box { num[][] data }\nvar b = new Box\nb.data[1][1] = 9\nprint b.data', '9']
  ])('erhält undef nur an primitiven Elementen: %s', async (source, output) => {
    expect(await executePseudo2(source)).toBe(output);
  });

  test.each(['0', '-1', '3 / 2', '1 / 0', '9007199254740992'])('prüft dynamische Größen vor dem Anlegen: %s', async size => {
    await expect(executePseudo2(`var size = ${size}\nvar a[size] = 1\nprint a`)).rejects.toThrow('mindestens ein Element');
  });

  test('sichert die Laufzeit auch ohne vorgelagerte Validierung ab', () => {
    const runtime = `${OBSERVABLE_ARRAY_RUNTIME}\n${PSEUDO2_RUNTIME_HELPERS}\n`;
    for (const statement of ['new ObservableArray(undefined)', 'new ObservableArray([])',
      'new ObservableArray([1]).set(undefined)', 'new ObservableArray([1]).set([])',
      '__ps2_arrayLiteral([])', '__ps2_array(0, () => 1)', '__ps2_arrayLength(undefined)']) {
      expect(() => runInNewContext(runtime + statement)).toThrow(/Array/);
    }
    expect(runInNewContext(runtime + 'new ObservableArray([undefined]).length()')).toBe(1);
  });

  test('prüft Arraygrößen auch im schrittweise ausgeführten Debugger', async () => {
    const { model } = await parseRuntimeProgram('var size = 0\nvar a[size] = undef as num');
    const context = Pseudo2GeneratorContext.fromProgram(model, true, false, true);
    let result: Partial<ObservedExecutionResult> | undefined;
    const worker = {
      postMessage(message: Partial<ObservedExecutionResult> & { step?: unknown }) {
        if (message.step) queueMicrotask(() => void worker.onmessage({ data: { command: 'continue' } }));
        if (message.error) result = message;
      }
    } as { postMessage: (message: Partial<ObservedExecutionResult> & { step?: unknown }) => void;
      onmessage: (event: { data: Record<string, unknown> }) => Promise<void> };
    runInNewContext(OBSERVED_WORKER_SCRIPT, { self: worker });
    await worker.onmessage({ data: { source: generateProgram(model, context), debugMode: true, fieldNames: {} } });
    expect(result?.error).toContain('mindestens ein Element');
  });
});

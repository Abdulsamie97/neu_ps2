import { describe, expect, test } from 'vitest';
import { executePseudo2, executePseudo2Raw } from '../helpers/runtime-test-utils.js';

describe('Array indices', () => {
  test.each(['3 / 2', '0 / 0', '1 / 0', '-1 / 0', '9007199254740992'])
    ('rejects non-integer or unsafe indices when reading and writing: %s', async index => {
      for (const statement of [`print A[${index}]`, `A[${index}] = 99`, `A[${index}] += 1`]) {
        await expect(executePseudo2Raw(`var A = [10, 20, 30]\n${statement}`))
          .rejects.toThrow('Der Arrayindex muss eine endliche, sicher darstellbare Ganzzahl sein.');
      }
    });

  test.each([-1, 0, 4])('reports one-based bounds without an unset name: %s', async index => {
    const message = `Arrayindex ${index} liegt außerhalb des Arrays (Länge 3).`;
    for (const statement of [`print A[${index}]`, `A[${index}] = 99`]) {
      await expect(executePseudo2Raw(`var A = [10, 20, 30]\n${statement}`))
        .rejects.toThrow(new Error(message));
    }
  });

  test('checks indices on struct fields and nested arrays', async () => {
    const setup = 'struct Items { num[] values }\nvar box = new Items\nbox.values = [10, 20]\nvar nested = [[10, 20]]\n';
    for (const statement of ['print box.values[3 / 2]', 'box.values[0 / 0] = 99',
      'print nested[1][3 / 2]', 'nested[1][1 / 0] = 99']) {
      await expect(executePseudo2Raw(setup + statement)).rejects.toThrow('Ganzzahl');
    }
  });

  test('rejects all indices on an empty array', async () => {
    await expect(executePseudo2Raw('var A[0] = 0\nprint A[1]'))
      .rejects.toThrow('Arrayindex 1 liegt außerhalb des Arrays (Länge 0).');
    await expect(executePseudo2Raw('var A[0] = 0\nA[1] = 1'))
      .rejects.toThrow('Arrayindex 1 liegt außerhalb des Arrays (Länge 0).');
  });

  test('keeps valid accesses one-based and evaluates each index once', async () => {
    expect(await executePseudo2(`
var A = [10, 20, 30]
var calls = 0
func index()
    calls += 1
    return 2
print A[1]
A[index()] += 5
print A[index()]
A[index()] = 40
print A[2]
print A[3]
print calls
`)).toBe('10 25 40 30 3');
  });
});

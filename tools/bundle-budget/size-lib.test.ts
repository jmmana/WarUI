import { describe, expect, it } from 'vitest';
// @ts-expect-error plain ESM script without types
import * as lib from '../../scripts/size-lib.mjs';

describe('size-lib', () => {
  it('budget is measured KB plus 15 percent, rounded up', () => {
    expect(lib.budgetFor(10 * 1024)).toBe(11.5);
    expect(lib.budgetFor(1)).toBe(0.1);
  });

  it('compares with budgets', () => {
    const budgets = {
      a: { budget: 1, enforce: true },
      b: { budget: 1, enforce: false },
    };
    expect(lib.compare('a', 2048, budgets).status).toBe('over');
    expect(lib.compare('a', 512, budgets).status).toBe('ok');
    expect(lib.compare('c', 512, budgets).status).toBe('none');
  });

  it('fails only enforced entries that are over', () => {
    const budgets = {
      a: { budget: 1, enforce: true },
      b: { budget: 1, enforce: false },
    };
    const rows = [
      lib.compare('a', 2048, budgets),
      lib.compare('b', 2048, budgets),
    ];
    expect(lib.failing(rows).map((r: { entry: string }) => r.entry)).toEqual([
      'a',
    ]);
  });

  it('sorts by size descending and formats a table', () => {
    const rows = [
      { entry: 'x', bytes: 1024, budget: 2, status: 'ok' },
      { entry: 'y', bytes: 2048, budget: undefined, status: 'none' },
    ];
    const lines = lib.formatTable(rows).split('\n');
    expect(lines[2]).toBe('| y | 2.0 | - | none |');
    expect(lines[3]).toBe('| x | 1.0 | 2.0 | ok |');
  });

  it('replaces the marked section or appends it', () => {
    const body = 'NEW';
    const replaced = lib.replaceSection(
      `a\n${lib.START}\nold\n${lib.END}\nb`,
      body,
    );
    expect(replaced).toBe(`a\n${lib.START}\nNEW\n${lib.END}\nb`);
    expect(lib.replaceSection('a\n', body)).toBe(
      `a\n\n${lib.START}\nNEW\n${lib.END}\n`,
    );
  });
});

import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs tool without declarations
import * as tool from './measure.mjs';

describe('bundle budget tool', () => {
  it('lists component entries', () => {
    const names: string[] = tool.listEntries(['button']);
    expect(names).toEqual(['button']);
  });

  it('measures a gzip size', async () => {
    expect(await tool.gzipSizeOf('button')).toBeGreaterThan(1000);
  });

  it('flags over-budget and unbudgeted components', () => {
    const { rows, failed } = tool.checkBudgets(
      { a: 10, b: 20, c: 5 },
      { a: 10, b: 19 },
    );
    expect(rows.map((r: { status: string }) => r.status)).toEqual([
      'ok',
      'OVER',
      'NO BUDGET',
    ]);
    expect(failed).toHaveLength(2);
  });

  it('finds budgets above first load x 1.05 and only lowers them', () => {
    const budgets = { a: 105, b: 200, c: 50 };
    const loose = tool.findLooseBudgets({ a: 100, b: 100, c: 60 }, budgets);
    expect(loose).toEqual([{ name: 'b', budget: 200, target: 105 }]);
    expect(tool.lowerBudgets(budgets, loose)).toEqual({ a: 105, b: 105, c: 50 });
  });

  it('prints a table', () => {
    const text: string = tool.formatTable([
      { name: 'x', size: 1, budget: 2, status: 'ok' },
    ]);
    expect(text).toContain('component');
    expect(text).toMatch(/x\s+1\s+2\s+ok/);
  });

  it('keeps every shipped component within its budget', async () => {
    const budgets = JSON.parse(
      (await import('node:fs')).readFileSync(tool.budgetFile, 'utf8'),
    );
    const sizes: Record<string, number> = {};
    for (const name of tool.listEntries(['button', 'tabs', 'alert']))
      sizes[name] = await tool.gzipSizeOf(name);
    expect(tool.checkBudgets(sizes, budgets).failed).toEqual([]);
  }, 60_000);
});

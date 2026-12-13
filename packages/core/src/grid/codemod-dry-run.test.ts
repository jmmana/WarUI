import { describe, expect, it } from 'vitest';
import { runGridCodemod } from './codemod-dry-run.js';

describe('codemod', () => {
  const rules = [{ from: 'enableSorting', to: 'sortable' }];
  it('rewrites', () => {
    expect(
      runGridCodemod('a.enableSorting = 1; enableSorting', rules).output,
    ).toBe('a.sortable = 1; sortable');
  });
  it('dry run keeps source and reports', () => {
    const r = runGridCodemod('enableSorting', rules, { dryRun: true });
    expect(r.output).toBe('enableSorting');
    expect(r.changes[0]?.count).toBe(1);
  });
});

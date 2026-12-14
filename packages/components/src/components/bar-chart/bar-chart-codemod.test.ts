import { describe, expect, it } from 'vitest';
import { exitCode, report, runAll, toSarif } from './bar-chart-codemod.js';

describe('codemods', () => {
  const before = '<WarBarChart barRadius={4} />';
  it('rewrites and is idempotent', () => {
    const once = runAll(before);
    expect(once.code).toBe('<WarBarChart cornerRadius={4} />');
    expect(runAll(once.code).changes).toBe(0);
  });
  it('flags spread props instead of guessing', () => {
    const r = runAll('<WarBarChart {...props} />');
    expect(r.flagged).toHaveLength(1);
    expect(r.code).toContain('TODO(war-codemod)');
  });
  it('reports and picks exit codes', () => {
    const r = report({ 'a.tsx': before, 'b.tsx': '<WarBarChart {...p} />' });
    expect(r.totals).toEqual({ changes: 1, flagged: 1 });
    expect(exitCode(r, 'flagged')).toBe(1);
    expect(exitCode(r, undefined)).toBe(0);
    expect(JSON.stringify(toSarif(r))).toContain('b.tsx');
  });
});

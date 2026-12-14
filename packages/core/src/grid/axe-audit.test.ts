import { describe, expect, it } from 'vitest';
import {
  gridAuditRules,
  runGridAudit,
  summariseAxeResults,
} from './axe-audit.js';

const dirty = {
  violations: [
    {
      id: 'aria-required-children',
      impact: 'critical' as const,
      help: 'Required children',
      nodes: [{ target: ['a'] }, { target: ['b'] }],
    },
    {
      id: 'color-contrast',
      impact: 'serious' as const,
      help: 'Contrast',
      nodes: [{ target: ['c'] }],
    },
  ],
  passes: [1, 2, 3],
};

describe('axe audit', () => {
  it('counts nodes by impact and fails on violations', () => {
    const s = summariseAxeResults(dirty);
    expect(s.passed).toBe(false);
    expect(s.byImpact).toEqual({
      minor: 0,
      moderate: 0,
      serious: 1,
      critical: 2,
    });
    expect(s.violations[0]).toEqual({
      rule: 'aria-required-children',
      impact: 'critical',
      help: 'Required children',
      nodes: 2,
    });
    expect(s.passes).toBe(3);
  });
  it('passes a clean run', () => {
    expect(summariseAxeResults({ violations: [], passes: [] }).passed).toBe(
      true,
    );
  });
  it('hands the rule tags to the runner', async () => {
    let seen: string[] = [];
    const summary = await runGridAudit({}, (_root, options) => {
      seen = options.runOnly.values;
      return Promise.resolve({ violations: [], passes: [1] });
    });
    expect(seen).toEqual([...gridAuditRules]);
    expect(summary.passed).toBe(true);
  });
});

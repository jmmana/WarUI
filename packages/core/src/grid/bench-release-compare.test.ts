import { describe, expect, it } from 'vitest';
import {
  benchVerdictSymbol,
  compareBenchVersions,
} from './bench-release-compare.js';

const a = {
  version: '1',
  machineId: 'm1',
  harnessVersion: 'h',
  commit: 'aaa',
  p50: 100,
  sdMs: 2,
};
describe('compareBenchVersions', () => {
  it('computes deltas and verdicts', () => {
    const r = compareBenchVersions(a, {
      ...a,
      version: '2',
      commit: 'bbb',
      p50: 80,
    });
    expect(r).toMatchObject({
      absolute: -20,
      percent: -20,
      verdict: 'faster',
      commit: 'bbb',
    });
    expect(compareBenchVersions(a, { ...a, p50: 101 }).verdict).toBe(
      'no significant change',
    );
  });
  it('warns across machines', () => {
    const r = compareBenchVersions(a, { ...a, machineId: 'm2' });
    expect(r.warning).toBeDefined();
    expect(r.verdict).toBe('not comparable');
  });
  it('adds a text symbol', () => {
    expect(benchVerdictSymbol('slower')).toContain('slower');
  });
});

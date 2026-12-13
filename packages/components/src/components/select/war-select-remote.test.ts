import { describe, expect, it } from 'vitest';
import { $, create } from './select-test-kit.js';
import {
  AllExceptSelection,
  auditSelectAccessibility,
  remoteWindow,
  resolveInBatches,
} from './select-remote.js';

describe('WarSelect remote helpers', () => {
  it('SELE-A22-F23 records an all-except selection', () => {
    const s = new AllExceptSelection();
    s.selectAll();
    s.toggle(3);
    expect(s.has(3)).toBe(false);
    expect(s.has(4)).toBe(true);
    expect(s.count(1000)).toBe(999);
    expect(s.toQuery()).toEqual({ mode: 'all-except', ids: [3] });
  });

  it('SELE-A06-F17 resolves ids in batches', async () => {
    const calls: number[] = [];
    const out = await resolveInBatches([1, 2, 3, 4, 5], 2, (b) => {
      calls.push(b.length);
      return Promise.resolve(b);
    });
    expect(calls).toEqual([2, 2, 1]);
    expect(out).toHaveLength(5);
  });

  it('SELE-A06-F25 computes the window for a random-access list', () => {
    expect(remoteWindow(1000, 200, 20, 100000)).toEqual({
      offset: 45,
      limit: 20,
      height: 2000000,
    });
  });

  it('SELE-A13-F26 audits a rendered select locally', async () => {
    const el = await create({ label: 'Fruit' });
    expect($(el, 'trigger')).toBeTruthy();
    const findings = auditSelectAccessibility(el.shadowRoot!);
    expect(findings.find((f) => f.rule === 'trigger-has-role')?.ok).toBe(true);
  });
});

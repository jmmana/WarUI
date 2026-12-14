import { describe, expect, it } from 'vitest';
import {
  virtualizationOffNeedsConfirm,
  wideColumnWindow,
} from './bench-wide-columns.js';

describe('wide columns', () => {
  it('bounds rendered columns', () => {
    const w = wideColumnWindow(0, 1000, 100, 500, {
      virtualization: true,
      overscan: 2,
    });
    expect(w.count).toBeLessThan(20);
    expect(w.first).toBe(0);
    expect(
      wideColumnWindow(0, 1000, 100, 500, { virtualization: false }).count,
    ).toBe(500);
  });
  it('confirms disabling', () => {
    expect(virtualizationOffNeedsConfirm(500)).toBe(true);
    expect(virtualizationOffNeedsConfirm(20)).toBe(false);
  });
});

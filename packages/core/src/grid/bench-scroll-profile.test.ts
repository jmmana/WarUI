import { describe, expect, it } from 'vitest';
import {
  needsScrollConfirmation,
  profileFrames,
  scrollScript,
} from './bench-scroll-profile.js';

describe('scroll profile', () => {
  it('is deterministic', () => {
    expect(scrollScript('vertical', 3, { x: 10, y: 100 })).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 50 },
      { x: 0, y: 100 },
    ]);
    expect(scrollScript('jump', 2, { x: 1, y: 1 })).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
  });
  it('reports frame stats', () => {
    const r = profileFrames([10, 10, 10, 40], 16.7, [60, 10]);
    expect(r.overBudgetPercent).toBe(25);
    expect(r.longTasks).toBe(1);
    expect(profileFrames([10]).longTasks).toBe('unavailable');
  });
  it('asks reduced-motion users first', () => {
    expect(needsScrollConfirmation(true, false)).toBe(true);
    expect(needsScrollConfirmation(true, true)).toBe(false);
    expect(needsScrollConfirmation(false, false)).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { GridWaterMarks } from './agg-water-marks.js';

describe('water marks', () => {
  it('never moves back', () => {
    const w = new GridWaterMarks();
    w.observe('g', 10);
    w.observe('g', 4);
    w.observe('g', 7);
    expect(w.highWater('g')).toBe(10);
    expect(w.lowWater('g')).toBe(4);
  });
  it('resets chosen groups', () => {
    const w = new GridWaterMarks();
    w.observe('a', 1);
    w.observe('b', 2);
    w.resetWaterMarks(['a']);
    expect(w.highWater('a')).toBeUndefined();
    expect(w.highWater('b')).toBe(2);
    w.resetWaterMarks();
    expect(w.highWater('b')).toBeUndefined();
  });
  it('persists', () => {
    const w = new GridWaterMarks();
    w.observe('a', 3);
    w.observe('a', 9);
    const w2 = new GridWaterMarks();
    w2.restore(w.toJSON());
    expect(w2.highWater('a')).toBe(9);
  });
});

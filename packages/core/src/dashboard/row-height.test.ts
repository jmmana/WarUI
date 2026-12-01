import { describe, expect, it } from 'vitest';
import {
  baseUnitWidth,
  createFrameScheduler,
  minRowHeight,
  resolveRowHeight,
  spanSize,
} from './row-height.js';

describe('row height modes', () => {
  it('makes a 1x1 item square within 1px at several widths', () => {
    for (const containerWidth of [320, 777.5, 1000, 1280, 1919]) {
      const input = { containerWidth, columns: 12, gapX: 10 };
      const unit = baseUnitWidth(input);
      const rowHeight = resolveRowHeight(
        { rowHeightMode: 'ratio', rowRatio: 1 },
        input,
      );
      const width = spanSize(1, unit, 10);
      const height = spanSize(1, rowHeight, 10);
      expect(Math.abs(width - height)).toBeLessThan(1);
    }
  });

  it('scales row height with the ratio', () => {
    const input = { containerWidth: 1000, columns: 10, gapX: 0 };
    expect(resolveRowHeight({ rowHeightMode: 'ratio', rowRatio: 0.5 }, input)).toBe(50);
    expect(resolveRowHeight({ rowHeightMode: 'ratio', rowRatio: 2 }, input)).toBe(200);
  });

  it('ignores rowRatio in fixed mode', () => {
    const input = { containerWidth: 1000, columns: 12, gapX: 10 };
    const fixed = resolveRowHeight(
      { rowHeightMode: 'fixed', rowHeight: 64, rowRatio: 3 },
      input,
    );
    expect(fixed).toBe(64);
    expect(
      resolveRowHeight({ rowHeight: 64, rowRatio: Number.NaN }, { ...input, containerWidth: 300 }),
    ).toBe(64);
  });

  it('uses the base unit track width with fr tracks', () => {
    const input = { containerWidth: 430, columns: 3, gapX: 15, tracks: [1, 2, 1] };
    expect(baseUnitWidth(input)).toBe(100);
    expect(resolveRowHeight({ rowHeightMode: 'ratio', rowRatio: 0.5 }, input)).toBe(50);
  });

  it('clamps a zero-width container and tiny ratios', () => {
    const zero = { containerWidth: 0, columns: 12, gapX: 10 };
    expect(baseUnitWidth(zero)).toBe(0);
    expect(resolveRowHeight({ rowHeightMode: 'ratio', rowRatio: 1 }, zero)).toBe(minRowHeight);
    const small = { containerWidth: 120, columns: 12, gapX: 0 };
    expect(resolveRowHeight({ rowHeightMode: 'ratio', rowRatio: 0.01 }, small)).toBe(minRowHeight);
  });

  it('rejects invalid input', () => {
    const input = { containerWidth: 100, columns: 4, gapX: 0 };
    expect(() => resolveRowHeight({ rowHeightMode: 'ratio', rowRatio: 0 }, input)).toThrow(RangeError);
    expect(() => baseUnitWidth({ ...input, columns: 0 })).toThrow(RangeError);
    expect(() => baseUnitWidth({ ...input, tracks: [1, 1] })).toThrow(RangeError);
    expect(() => resolveRowHeight({ rowHeight: -5 }, input)).toThrow(RangeError);
  });
});

describe('createFrameScheduler', () => {
  function harness() {
    const callbacks: (() => void)[] = [];
    const applied: number[] = [];
    const scheduler = createFrameScheduler<number>(
      (value) => applied.push(value),
      (callback) => callbacks.push(callback) - 1,
      () => callbacks.splice(0),
    );
    return { callbacks, applied, scheduler };
  }

  it('recalculates at most once per frame with the latest value', () => {
    const { callbacks, applied, scheduler } = harness();
    for (const width of [100, 200, 300, 400, 500]) scheduler.schedule(width);
    expect(callbacks).toHaveLength(1);
    callbacks.splice(0).forEach((run) => run());
    expect(applied).toEqual([500]);
    expect(scheduler.pending).toBe(false);
    scheduler.schedule(600);
    callbacks.splice(0).forEach((run) => run());
    expect(applied).toEqual([500, 600]);
  });

  it('cancels a pending frame', () => {
    const { callbacks, applied, scheduler } = harness();
    scheduler.schedule(1);
    scheduler.cancel();
    expect(scheduler.pending).toBe(false);
    expect(callbacks).toHaveLength(0);
    expect(applied).toEqual([]);
  });
});
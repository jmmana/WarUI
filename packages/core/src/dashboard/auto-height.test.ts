import { describe, expect, it } from 'vitest';
import {
  computeAutoHeight,
  createAutoHeightController,
  type AutoHeightChange,
  type AutoHeightController,
  type AutoHeightControllerOptions,
  type ItemMeasuredEvent,
  type Schedule,
} from './auto-height.js';
import { spanSize } from './row-height.js';

const geometry = { rowHeight: 40, gapY: 10 };

describe('computeAutoHeight', () => {
  it('returns the smallest h whose pixel height covers the content', () => {
    for (const content of [0, 1, 40, 41, 90, 91, 140, 140.5, 333, 1000]) {
      const { h } = computeAutoHeight(content, geometry);
      expect(spanSize(h, 40, 10)).toBeGreaterThanOrEqual(content);
      if (h > 1) expect(spanSize(h - 1, 40, 10)).toBeLessThan(content);
    }
    expect(computeAutoHeight(140, geometry).h).toBe(3);
    expect(computeAutoHeight(141, geometry).h).toBe(4);
  });

  it('respects minH and maxH and reports overflow', () => {
    expect(computeAutoHeight(0, geometry, { minH: 2 })).toEqual({ h: 2, overflow: false });
    expect(computeAutoHeight(1000, geometry, { maxH: 4 })).toEqual({ h: 4, overflow: true });
    expect(computeAutoHeight(150, geometry, { maxH: 4 })).toEqual({ h: 4, overflow: false });
  });

  it('treats invalid content heights as 0', () => {
    expect(computeAutoHeight(Number.NaN, geometry).h).toBe(1);
    expect(computeAutoHeight(-5, geometry).h).toBe(1);
  });

  it('rejects a non-positive row height', () => {
    expect(() => computeAutoHeight(10, { rowHeight: 0, gapY: 0 })).toThrow(RangeError);
  });
});

function harness(extra: Partial<AutoHeightControllerOptions> = {}) {
  const queue: (() => void)[] = [];
  const schedule: Schedule = (run) => {
    let live = true;
    queue.push(() => {
      if (live) run();
    });
    return () => {
      live = false;
    };
  };
  const resolved: AutoHeightChange[][] = [];
  const measured: ItemMeasuredEvent[] = [];
  const controller = createAutoHeightController({
    geometry: () => geometry,
    onResolve: (changes) => resolved.push([...changes]),
    onMeasured: (event) => measured.push(event),
    schedule,
    ...extra,
  });
  const run = () => queue.splice(0).forEach((fn) => fn());
  return { controller, resolved, measured, run };
}

describe('createAutoHeightController', () => {
  it('fires itemMeasured and resolves h', () => {
    const { controller, resolved, measured, run } = harness();
    controller.register({ id: 'a', h: 1, autoHeight: true, minH: 2, maxH: 5 });
    controller.measure('a', 141);
    run();
    expect(measured).toEqual([{ id: 'a', contentHeight: 141, h: 4 }]);
    expect(resolved).toEqual([[{ id: 'a', h: 4, overflow: false }]]);
    controller.measure('a', 20);
    run();
    expect(controller.getItem('a')).toEqual({ h: 2, overflow: false });
    controller.measure('a', 5000);
    run();
    expect(controller.getItem('a')).toEqual({ h: 5, overflow: true });
  });

  it('does not loop on engine-induced measurements', () => {
    const ref: { controller?: AutoHeightController } = {};
    let calls = 0;
    const h = harness({
      onResolve: () => {
        calls++;
        ref.controller?.measure('a', 900);
      },
    });
    ref.controller = h.controller;
    h.controller.register({ id: 'a', h: 1, autoHeight: true });
    h.controller.measure('a', 200);
    h.run();
    h.run();
    expect(calls).toBe(1);
    expect(h.measured).toHaveLength(1);
  });

  it('ignores a repeated content height after the engine resized the item', () => {
    const { controller, measured, run } = harness();
    controller.register({ id: 'a', h: 1, autoHeight: true });
    controller.measure('a', 200);
    run();
    controller.measure('a', 200.2);
    run();
    expect(measured).toHaveLength(1);
  });

  it('batches 20 auto items into one resolution', () => {
    const { controller, resolved, measured, run } = harness();
    for (let i = 0; i < 20; i++) controller.register({ id: `i${i}`, h: 1, autoHeight: true });
    for (let i = 0; i < 20; i++) controller.measure(`i${i}`, 100);
    run();
    expect(resolved).toHaveLength(1);
    expect(resolved[0]).toHaveLength(20);
    expect(measured).toHaveLength(20);
    expect(resolved[0]?.every((change) => change.h === 3)).toBe(true);
  });

  it('uses the latest pending measurement', () => {
    const { controller, measured, run } = harness();
    controller.register({ id: 'a', h: 1, autoHeight: true });
    controller.measure('a', 100);
    controller.measure('a', 300);
    run();
    expect(measured).toEqual([{ id: 'a', contentHeight: 300, h: 6 }]);
  });

  it('ignores hidden, unmeasurable and non-auto items', () => {
    let content: number | undefined;
    const { controller, resolved, measured, run } = harness({ measureContent: () => content });
    controller.register({ id: 'a', h: 2, autoHeight: true });
    controller.register({ id: 'b', h: 2 });
    controller.measure('a', null);
    controller.measure('a', undefined);
    controller.measure('a', Number.NaN);
    controller.measure('b', 500);
    controller.remeasure('a');
    run();
    expect(measured).toHaveLength(0);
    expect(resolved).toHaveLength(0);
    expect(controller.getItem('a')?.h).toBe(2);
    content = 100;
    controller.remeasure('a');
    run();
    expect(measured).toEqual([{ id: 'a', contentHeight: 100, h: 3 }]);
  });

  it('remeasure bypasses the unchanged-height filter', () => {
    const { controller, measured, run } = harness({ measureContent: () => 100 });
    controller.register({ id: 'a', h: 1, autoHeight: true });
    controller.measure('a', 100);
    run();
    controller.remeasure('a');
    run();
    expect(measured).toHaveLength(2);
  });

  it('drops pending work after unregister and dispose', () => {
    const { controller, measured, run } = harness();
    controller.register({ id: 'a', h: 1, autoHeight: true });
    controller.measure('a', 100);
    controller.unregister('a');
    run();
    controller.register({ id: 'b', h: 1, autoHeight: true });
    controller.measure('b', 100);
    controller.dispose();
    run();
    expect(measured).toHaveLength(0);
  });

  it('flush resolves immediately', () => {
    const { controller, measured } = harness();
    controller.register({ id: 'a', h: 1, autoHeight: true });
    controller.measure('a', 100);
    controller.flush();
    expect(measured).toHaveLength(1);
  });
});
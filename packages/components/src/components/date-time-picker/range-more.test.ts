import { expect, test, vi } from 'vitest';
import {
  auditRtl,
  clampPanes,
  createCapabilities,
  createEventStamper,
  createLongPress,
  distributeFragment,
  fromExclusiveEnd,
  manifestViolations,
  monthGrid,
  offsetOfMonth,
  runA11yChecks,
  shiftPanesOnSelect,
  snapToStep,
  toExclusiveEnd,
  topMonthAt,
  virtualWindow,
} from './range-more.js';

test('snapToStep policies', () => {
  expect(snapToStep(7, 15, 'nearest')).toBe(0);
  expect(snapToStep(8, 15, 'nearest')).toBe(15);
  expect(snapToStep(44, 15, 'floor')).toBe(30);
  expect(snapToStep(7, 15, 'reject')).toBeUndefined();
  expect(snapToStep(55, 15, 'nearest')).toBe(45);
});
test('fragments fill consecutive segments', () => {
  const order = ['month', 'day', 'year'] as const;
  expect(distributeFragment('15', order, 1)).toEqual({ day: 15 });
  expect(distributeFragment('03/2025', order, 0)).toEqual({
    month: 3,
    year: 2025,
  });
  expect(distributeFragment('2025-03-15', order, 1)).toEqual({
    year: 2025,
    month: 3,
    day: 15,
  });
});
test('panes never cross and shift on select', () => {
  expect(clampPanes({ left: 5, right: 5 }, 'left', false)).toEqual({
    left: 5,
    right: 6,
  });
  expect(clampPanes({ left: 5, right: 5 }, 'right', false)).toEqual({
    left: 4,
    right: 5,
  });
  expect(
    shiftPanesOnSelect({ left: 0, right: 1 }, 'right', 'start-to-first-pane'),
  ).toEqual({ left: 1, right: 2 });
  expect(shiftPanesOnSelect({ left: 0, right: 1 }, 'right', 'none')).toEqual({
    left: 0,
    right: 1,
  });
});
test('virtual window and scroll maths', () => {
  expect(virtualWindow(10, 2, 2, 100).count).toBe(6);
  expect(virtualWindow(0, 2, 2, 100).start).toBe(0);
  expect(topMonthAt(250, [100, 100, 100])).toBe(2);
  expect(offsetOfMonth(2, [100, 120, 100])).toBe(220);
});
test('grid has unique consecutive days in a DST month', () => {
  const g = monthGrid(2024, 3);
  expect(new Set(g).size).toBe(g.length);
  expect(g).toContain('2024-03-10');
  expect(g.length % 7).toBe(0);
});
test('long press fires once and can be cancelled', () => {
  vi.useFakeTimers();
  const fire = vi.fn();
  const lp = createLongPress(fire, 300);
  lp.start();
  vi.advanceTimersByTime(299);
  lp.cancel();
  vi.advanceTimersByTime(10);
  expect(fire).not.toHaveBeenCalled();
  lp.start();
  vi.advanceTimersByTime(300);
  expect(fire).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});
test('exclusive end round trips', () => {
  expect(toExclusiveEnd('2024-02-28')).toBe('2024-02-29');
  expect(fromExclusiveEnd(toExclusiveEnd('2024-12-31'))).toBe('2024-12-31');
});
test('stamper, manifest, capabilities', () => {
  const stamp = createEventStamper(() => 42);
  expect(stamp({ a: 1 })).toEqual({ a: 1, sequence: 1, timestamp: 42 });
  expect(stamp({}).sequence).toBe(2);
  expect(manifestViolations('range-change', { start: 1 })).toEqual(['end']);
  expect(createCapabilities(['b', 'a', 'a']).features).toEqual(['a', 'b']);
});
test('audits', () => {
  expect(
    auditRtl([
      {
        selector: '.x',
        styles: { 'margin-left': '4px', 'margin-inline-start': '4px' },
      },
    ]),
  ).toHaveLength(1);
  expect(
    runA11yChecks([{ target: 'row>cell', role: 'gridcell', tag: 'td' }]),
  ).toEqual([{ rule: 'accessible-name', target: 'row>cell' }]);
});

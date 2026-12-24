import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import { computeChannel } from './gantt-link-channel.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);
const task = (id: string, start: number, duration: number) => ({
  id,
  name: id,
  start: day(start),
  duration,
});
// Bars in the rows between lie across the straight way down.
const TASKS = [
  task('a', 1, 2),
  task('x', 2, 6),
  task('y', 4, 3),
  task('b', 5, 2),
  task('c', 6, 2),
];

afterEach(() => document.body.replaceChildren());

async function createChart(
  properties: Partial<WarGanttChart>,
): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS }, properties);
  const ready = new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  document.body.append(element);
  await ready;
  await element.updateComplete;
  return element;
}

/** The corners of each line of a path without rounded corners. */
const getCorners = (element: WarGanttChart) =>
  [...element.shadowRoot!.querySelectorAll('path.link')].map((path) =>
    path
      .getAttribute('d')!
      .split(/[ML]/)
      .filter(Boolean)
      .map(
        (pair) => pair.trim().split(/[ ,]+/).map(Number) as [number, number],
      ),
  );

const countCorners = (element: WarGanttChart) =>
  getCorners(element).flat().length;

/** Bars of other rows that an upright stretch of a line runs through. */
function countCrossings(element: WarGanttChart, ends: string[]): number {
  const rows = TASKS.map((item) => item.id);
  const bars = [...element.shadowRoot!.querySelectorAll<HTMLElement>('.bar')]
    .filter((bar) => !ends.includes(bar.dataset['id']!))
    .map((bar) => {
      const left = parseFloat(bar.style.insetInlineStart);
      const at = rows.indexOf(bar.dataset['id']!);
      const middle = (at + 0.5) * element.rowHeight;
      return { left, right: left + parseFloat(bar.style.width), middle };
    });
  let count = 0;
  for (const corners of getCorners(element))
    for (let i = 1; i < corners.length; i++) {
      const [[x1, y1], [x2, y2]] = [corners[i - 1]!, corners[i]!];
      if (x1 !== x2) continue;
      for (const bar of bars)
        if (
          x1 > bar.left &&
          x1 < bar.right &&
          Math.min(y1, y2) < bar.middle &&
          Math.max(y1, y2) > bar.middle
        )
          count++;
    }
  return count;
}

/** Parallel stretches side by side, closer than `spacing` and not joined. */
function findClose(
  element: WarGanttChart,
  ends: string[],
  spacing: number,
): string[] {
  const parts = getCorners(element).flatMap((corners, line) =>
    corners.slice(1).map((end, at) => {
      const start = corners[at]!;
      const axis = start[0] === end[0] ? 0 : 1;
      const run = [start[1 - axis]!, end[1 - axis]!].sort((a, b) => a - b);
      return { line, axis, at: start[axis], low: run[0]!, high: run[1]! };
    }),
  );
  return parts.flatMap((one, index) =>
    parts.slice(index + 1).flatMap((two) => {
      const [a, b] = [ends[one.line]!, ends[two.line]!];
      const gap = Math.abs(one.at - two.at);
      const isJoined = gap === 0 && (a[0] === b[0] || a[1] === b[1]);
      const isBeside =
        one.line !== two.line &&
        one.axis === two.axis &&
        Math.min(one.high, two.high) - Math.max(one.low, two.low) > 0;
      return isBeside && gap < spacing && !isJoined
        ? [`${a}/${b} axis ${one.axis} gap ${gap}`]
        : [];
    }),
  );
}

describe('war-gantt-chart lines round the bars', () => {
  const link = { from: 'a', to: 'b' };

  it('goes through no other bar, and only when asked', async () => {
    const element = await createChart({
      dependencies: [link],
      linkCornerRadius: 0,
    });
    expect(countCrossings(element, ['a', 'b'])).toBeGreaterThan(0);
    element.linkAvoidBars = true;
    // The routing loads with the first chart that asks for it.
    await vi.waitFor(() => expect(countCrossings(element, ['a', 'b'])).toBe(0));
    const round = getCorners(element)[0]!;
    element.linkRoutingBudget = 1;
    await element.updateComplete;
    expect(getCorners(element)[0]).not.toEqual(round);
  });

  it('keeps two upright stretches apart by the spacing', async () => {
    const element = await createChart({
      dependencies: [link, { from: 'a', to: 'c' }],
      linkAvoidBars: true,
      linkCornerRadius: 0,
      linkSegmentSpacing: 7,
    });
    await vi.waitFor(() => expect(countCorners(element)).toBeGreaterThan(8));
    const [first, second] = getCorners(element).map((corners) => {
      const tall = corners.findIndex(
        (at, i) =>
          i > 1 &&
          at[0] === corners[i - 1]![0] &&
          Math.abs(at[1] - corners[i - 1]![1]) > element.rowHeight,
      );
      return corners[tall]![0];
    });
    expect(Math.abs(first! - second!)).toBeGreaterThanOrEqual(7);
  });

  it.each([4, 8])(
    'keeps parallel stretches %s px apart or joins those of one bar edge',
    async (spacing) => {
      // Three lines leave one bar, two enter one, and two end on one date.
      const ends = ['ac', 'ad', 'ae', 'be', 'cf', 'df', 'bg'];
      const element = document.createElement('war-gantt-chart');
      element.rowHeight = 48;
      Object.assign(element, {
        tasks: [...'abcdefg'].map((id, at) => task(id, 1 + (at % 3) * 2, 2)),
        dependencies: ends.map(([from, to]) => ({ from, to })),
        linkAvoidBars: true,
        linkCornerRadius: 0,
        linkSegmentSpacing: spacing,
      });
      document.body.append(element);
      await vi.waitFor(() =>
        expect(countCorners(element)).toBeGreaterThan(ends.length * 6),
      );
      expect(findClose(element, ends, spacing)).toEqual([]);
    },
  );

  it('finds the nearer free place beside what is in the way', () => {
    expect(computeChannel([], 5)).toBe(5);
    expect(computeChannel([[0, 10]], 8)).toBe(10);
    const blocked = [
      [8, 20],
      [0, 10],
      [30, 40],
    ] as const;
    expect(computeChannel(blocked, 9)).toBe(0);
    expect(computeChannel(blocked, 25)).toBe(25);
  });
});

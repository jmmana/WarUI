import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttLinkMetrics } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = ['a', 'b', 'c', 'd'].map((id, at) => ({
  id,
  name: id.toUpperCase(),
  start: `2027-03-0${at * 2 + 1}`,
  duration: 2,
}));
const LINKS = [
  { id: 'ab', from: 'a', to: 'b' },
  { id: 'bc', from: 'b', to: 'c' },
  { id: 'cd', from: 'c', to: 'd' },
];

let stroked: number;
/** jsdom paints nothing: a context that counts and hits the last line. */
const painted: Record<string, unknown> = {
  stroke: () => stroked++,
  isPointInStroke: () => true,
};
const context = new Proxy(painted, {
  get: (target, key) => target[key as string] ?? (() => undefined),
  set: () => true,
});

beforeEach(() => {
  stroked = 0;
  vi.stubGlobal('Path2D', class {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function createChart(
  properties: Partial<WarGanttChart> = {},
): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(
    element,
    { tasks: TASKS, dependencies: LINKS, linkRenderer: 'canvas' },
    properties,
  );
  document.body.append(element);
  await vi.waitFor(() => expect(stroked).toBeGreaterThan(0));
  return element;
}

const find = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector)!;

describe('war-gantt-chart links on a canvas', () => {
  it('paints them in batches and draws no element for each', async () => {
    const seen: WarGanttLinkMetrics[] = [];
    const element = await createChart({
      linkRenderBatchSize: 1,
      performanceMetrics: (metrics) => seen.push(metrics),
    });
    await vi.waitFor(() => expect(seen.length).toBeGreaterThan(0));
    expect(seen.at(-1)).toMatchObject({ drawn: 3, total: 3 });
    expect(element.shadowRoot!.querySelector('path.link')).toBeNull();
    expect(find(element, 'canvas.links-canvas')).toBeTruthy();
    element.linkRenderer = 'svg';
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('canvas')).toBeNull();
  });

  it('selects the link under a press, says it and lets keys remove it', async () => {
    const element = await createChart();
    const pane = find(element, '.timeline-pane');
    find(element, 'canvas').getBoundingClientRect = () =>
      new DOMRect(0, 0, 500, 500);
    pane.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, composed: true }),
    );
    expect(element.selectedLinkId).toBe('cd');
    await element.updateComplete;
    expect(find(element, '.link-focus').textContent.trim()).toBe('C → D, FS');
    find(element, '.root').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
    );
    await vi.waitFor(() => expect(element.dependencies).toHaveLength(2));
  });

  it('tells how long the drawn renderer took too', async () => {
    const seen: WarGanttLinkMetrics[] = [];
    const element = document.createElement('war-gantt-chart');
    Object.assign(element, {
      tasks: TASKS,
      dependencies: LINKS,
      performanceMetrics: (metrics: WarGanttLinkMetrics) => seen.push(metrics),
    });
    document.body.append(element);
    await vi.waitFor(() => expect(seen.length).toBeGreaterThan(0));
    expect(seen.at(-1)!.renderMs).toBeGreaterThanOrEqual(0);
  });

  it('keeps the list of a merged connector under the pointer', async () => {
    const element = await createChart({
      tasks: [
        { id: 'p', name: 'P' },
        ...TASKS.map((task, at) =>
          at < 2 ? { ...task, parentId: 'p' } : task,
        ),
      ],
      dependencies: [
        { from: 'a', to: 'c' },
        { from: 'b', to: 'c' },
      ],
      collapsedLinkMode: 'merge',
    });
    element.collapse('p');
    await vi.waitFor(() =>
      expect(find(element, 'path.hit title')?.textContent).toBe(
        'A → C (FS)\nB → C (FS)',
      ),
    );
  });
});

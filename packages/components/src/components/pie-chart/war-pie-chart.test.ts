import { afterEach, describe, expect, it, vi } from 'vitest';
import { arcPath, shares, spread } from './pie-chart-geometry.js';
import { WarPieChart } from './war-pie-chart.js';

const data = [
  { label: 'A', value: 50 },
  { label: 'B', value: 30 },
  { label: 'C', value: 20 },
];

async function mount(props: Partial<WarPieChart> = {}): Promise<WarPieChart> {
  const element = new WarPieChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const marks = (e: WarPieChart) => [
  ...e.shadowRoot!.querySelectorAll<SVGGElement>('.mark'),
];
const press = (node: Element, key: string) =>
  node.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );

afterEach(() => document.body.replaceChildren());

describe('pie geometry', () => {
  it('rounds shares so they add to 100', () => {
    expect(shares([1, 1, 1], 3, 0)).toEqual([34, 33, 33]);
    expect(shares([1, 1], 0)).toEqual([0, 0]);
  });
  it('keeps spread labels apart and inside', () => {
    expect(spread([10, 10, 99], 10, 0, 100)).toEqual([10, 20, 99]);
  });
  it('draws full and empty rings', () => {
    expect(arcPath(0, 0, 0, 10, 0, 360)).toContain('Z');
    expect(arcPath(0, 0, 0, 10, 5, 5)).toBe('');
  });
});

describe('war-pie-chart', () => {
  it('names each slice with value and share and fills a table', async () => {
    const chart = await mount();
    expect(marks(chart).map((m) => m.getAttribute('aria-label'))).toEqual([
      'A: 50, 50%',
      'B: 30, 30%',
      'C: 20, 20%',
    ]);
    expect(await chart.toCSV()).toContain('A,50,50');
  });

  it('recomputes shares when a slice is hidden', async () => {
    const chart = await mount();
    chart.toggleItem('A', false);
    await chart.updateComplete;
    expect(chart.getItems().map((i) => i.percent)).toEqual([60, 40]);
  });

  it('moves with arrows and selects with Enter', async () => {
    const chart = await mount({ selectionMode: 'multiple' });
    const changed = vi.fn();
    chart.addEventListener('war-selection-change', changed);
    press(marks(chart)[0]!, 'ArrowRight');
    await chart.updateComplete;
    expect(marks(chart)[1]!.getAttribute('tabindex')).toBe('0');
    press(marks(chart)[1]!, 'Enter');
    expect(chart.selected).toEqual(['B']);
    expect(changed).toHaveBeenCalled();
  });

  it('groups small slices into a drillable one', async () => {
    const chart = await mount({ groupBelow: 35 });
    expect(chart.getItems().map((i) => i.label)).toEqual(['A', 'Other']);
    expect(chart.drillDown('Other')).toBe(true);
    await chart.updateComplete;
    expect(chart.getItems().map((i) => i.label)).toEqual(['B', 'C']);
  });

  it('refuses negative values unless told otherwise', async () => {
    const chart = await mount({ data: [['A', -1]] });
    expect(chart.shadowRoot!.querySelector('[role="alert"]')).not.toBeNull();
    chart.negativePolicy = 'absolute';
    await chart.updateComplete;
    expect(chart.getTotal()).toBe(1);
  });

  it('aggregates raw rows', async () => {
    const chart = await mount({
      data: [
        ['A', 1],
        ['A', 2],
      ],
      aggregate: 'sum',
    });
    expect(chart.getTotal()).toBe(3);
  });

  it('shows the error state of a failing source and retries', async () => {
    let calls = 0;
    const chart = await mount({
      source: () =>
        calls++ ? Promise.resolve(data) : Promise.reject(new Error('no')),
    });
    await vi.waitFor(() =>
      expect(chart.shadowRoot!.querySelector('[role="alert"]')).not.toBeNull(),
    );
    await chart.reload();
    await chart.updateComplete;
    expect(marks(chart)).toHaveLength(3);
  });
});

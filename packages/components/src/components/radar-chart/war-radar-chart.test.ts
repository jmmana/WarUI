import { afterEach, describe, expect, it } from 'vitest';
import { polygonArea, position } from './radar-math.js';
import { WarRadarChart } from './war-radar-chart.js';

const data = [
  { name: 'One', values: { a: 10, b: 20, c: 30 } },
  { name: 'Two', values: { a: 30, b: 20, c: 10 } },
];

async function mount(props: Partial<WarRadarChart> = {}) {
  const element = new WarRadarChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const marks = (e: WarRadarChart) => [
  ...e.shadowRoot!.querySelectorAll<SVGGElement>('.mark'),
];

afterEach(() => document.body.replaceChildren());

describe('radar math', () => {
  it('positions values, inverted and logarithmic', () => {
    expect(position(5, 0, 10)).toBe(0.5);
    expect(position(5, 0, 10, 'linear', true)).toBe(0.5);
    expect(position(10, 1, 100, 'log')).toBe(0.5);
    expect(polygonArea([1, 1, 1])).toBe(1);
  });
});

describe('war-radar-chart', () => {
  it('names every vertex and tabulates axes by series', async () => {
    const chart = await mount();
    expect(marks(chart)).toHaveLength(6);
    expect(marks(chart)[0]!.getAttribute('aria-label')).toBe('One, a: 10');
    expect(await chart.toCSV()).toContain('a,10,30');
  });

  it('moves up and down between series', async () => {
    const chart = await mount();
    marks(chart)[0]!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        composed: true,
      }),
    );
    await chart.updateComplete;
    expect(
      marks(chart).find((m) => m.getAttribute('tabindex') === '0')!.dataset[
        'key'
      ],
    ).toBe('Two/a');
  });

  it('edits and undoes a value, and selects an axis', async () => {
    const chart = await mount({ selectionMode: 'multiple' });
    chart.setValue('One', 'a', 25);
    await chart.updateComplete;
    expect(chart.getItems()[0]!.value).toBe(25);
    chart.undo();
    await chart.updateComplete;
    expect(chart.getItems()[0]!.value).toBe(10);
    chart.selectAxis('b');
    expect(chart.selected).toEqual(['One/b', 'Two/b']);
  });

  it('warns about missing values', async () => {
    const chart = await mount({
      indicators: [{ name: 'a' }, { name: 'b' }, { name: 'z' }],
    });
    expect(chart.getWarnings()).toContain('One: no value for z');
  });
});

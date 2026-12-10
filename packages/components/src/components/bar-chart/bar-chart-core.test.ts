import { describe, expect, it } from 'vitest';
import {
  createBarChart,
  hydrateBarChart,
  type Mismatch,
} from './bar-chart-core.js';
import { renderToSVG } from './bar-chart-ssr.js';

const base = {
  data: [
    { m: 'A', v: 1 },
    { m: 'B', v: 2 },
  ],
  categoryKey: 'm',
  series: [{ key: 'v' }],
  idPrefix: 'c',
};
describe('core mount', () => {
  it('update keeps the root and destroy empties the container', () => {
    const el = document.createElement('div');
    const chart = createBarChart(el, base);
    const root = chart.root;
    chart.update({
      data: [
        { m: 'A', v: 5 },
        { m: 'B', v: 2 },
      ],
    });
    expect(chart.root).toBe(root);
    expect(el.firstElementChild).toBe(root);
    chart.destroy();
    expect(el.childNodes).toHaveLength(0);
  });
  it('hydrates reusing nodes and reports mismatches', async () => {
    const el = document.createElement('div');
    el.innerHTML = renderToSVG(base).svg;
    const svg = el.firstElementChild;
    const bar = el.querySelector('rect');
    let events = 0;
    const found: Mismatch[] = [];
    const chart = hydrateBarChart(el, {
      ...base,
      data: [
        { m: 'A', v: 9 },
        { m: 'B', v: 2 },
      ],
      onHydrationMismatch: (m) => found.push(m),
    });
    chart.on('war-hydrated', () => (events += 1));
    await Promise.resolve();
    expect(el.firstElementChild).toBe(svg);
    expect(el.querySelector('rect')).toBe(bar);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((m) => m.path && m.reason)).toBe(true);
    expect(events).toBe(1);
  });
});

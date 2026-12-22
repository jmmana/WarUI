import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarPieChart } from '../pie-chart/war-pie-chart.js';

/** Holds the import of the palettes back until the test lets it through. */
const gate = vi.hoisted(() => {
  let open = (): void => {};
  const passed = new Promise<void>((done) => (open = done));
  return { passed, open: () => open() };
});
vi.mock('./theme-apply.js', async (load) => {
  await gate.passed;
  return load();
});

const tick = () => new Promise((done) => setTimeout(done, 5));

/** Mounts a chart and records its theme events, without waiting for the palettes. */
async function mount(theme: 'dark' | 'light') {
  const chart = new WarPieChart();
  Object.assign(chart, { data: [{ label: 'A', value: 1 }], noAnimation: true, theme });
  const events: string[] = [];
  chart.addEventListener('war-theme-change', (event) =>
    events.push((event as CustomEvent<{ theme: string }>).detail.theme),
  );
  document.body.append(chart);
  await tick();
  return { chart, events };
}

afterEach(() => document.body.replaceChildren());

describe('theme-change with palettes that load late', () => {
  it('stays quiet for the first theme and fires once for each later one', async () => {
    const first = await mount('dark');
    const early = await mount('dark');
    early.chart.theme = 'light';
    await tick();
    expect(early.events).toEqual([]);

    gate.open();
    await first.chart.updateComplete;
    await early.chart.updateComplete;
    expect(first.chart.style.getPropertyValue('--war-color-surface')).not.toBe('');
    expect(first.events).toEqual([]);
    expect(early.events).toEqual(['light']);

    first.chart.theme = 'light';
    await first.chart.updateComplete;
    expect(first.events).toEqual(['light']);
    expect(early.events).toEqual(['light']);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';
import type { WarBarChart } from './war-bar-chart.js';

const tree = [
  {
    month: 'EU',
    sales: 90,
    children: [
      { month: 'ES', sales: 50 },
      { month: 'FR', sales: 40 },
    ],
  },
  { month: 'AS', sales: 60 },
];
const style = (chart: WarBarChart) =>
  all(chart, '.bar')[0]!.getAttribute('style') ?? '';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('drill transitions', () => {
  it('slide, fade and expand pick the enter motion; none renders still', async () => {
    const motion = async (type: string) => {
      const chart = await mount({
        data: tree,
        drilldown: { enabled: true, transition: { type, duration: 250 } },
      });
      await chart.drillDown('EU');
      await chart.updateComplete;
      return style(chart);
    };
    expect(await motion('slide')).toContain('war-slide-y 250ms');
    expect(await motion('fade')).toContain('war-bar-in 250ms');
    expect(await motion('expand')).toContain('war-grow-y 250ms');
    expect(await motion('none')).toContain('--war-bar-motion:none');
  });
  it('drill up plays a different (fade) motion for expand and stagger delays children', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const chart = await mount({
      data: tree,
      drilldown: {
        enabled: true,
        transition: { type: 'expand', duration: 100, stagger: 30 },
      },
    });
    await chart.drillDown('EU');
    await chart.updateComplete;
    const bars = all(chart, '.bar');
    expect(bars[1]!.getAttribute('style')).toContain('30ms backwards');
    await vi.advanceTimersByTimeAsync(1000);
    chart.drillTo(0);
    await chart.updateComplete;
    expect(style(chart)).toContain('war-bar-in');
  });
  it('ignores a drill while the transition plays and reduced motion can be overridden', async () => {
    vi.useFakeTimers();
    const chart = await mount({
      data: tree,
      drilldown: {
        enabled: true,
        transition: { duration: 300, respectReducedMotion: false },
      },
    });
    expect(await chart.drillDown('EU')).toBe(true);
    expect(chart.hasAttribute('data-motion-always')).toBe(true);
    expect(await chart.drillDown('ES')).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(chart.getDrillPath()).toEqual(['EU']);
  });
});

describe('preserved level state', () => {
  const run = async (drilldown: object) => {
    const chart = await mount({
      data: tree,
      drilldown: {
        enabled: true,
        transition: { enabled: false },
        preserveState: true,
        ...drilldown,
      },
      series: [{ key: 'sales' }, { key: 'costs' }],
      selectionMode: 'single',
    });
    chart.selectedKeys = ['EU|sales'];
    chart.hiddenSeries = ['costs'];
    await chart.updateComplete;
    await chart.drillDown('EU');
    await chart.updateComplete;
    const child = {
      sel: [...chart.selectedKeys],
      hid: [...chart.hiddenSeries],
    };
    chart.drillTo(0);
    await chart.updateComplete;
    return {
      chart,
      child,
      back: { sel: [...chart.selectedKeys], hid: [...chart.hiddenSeries] },
    };
  };
  it('restores each preserved key on revisit and resets the unchecked ones', async () => {
    const all4 = await run({});
    expect(all4.child).toEqual({ sel: [], hid: [] });
    expect(all4.back).toEqual({ sel: ['EU|sales'], hid: ['costs'] });
    const some = await run({ preserveKeys: ['selection'] });
    expect(some.back).toEqual({ sel: ['EU|sales'], hid: [] });
  });
  it('carries inherited keys down to the child level', async () => {
    const out = await run({ inheritToChildren: ['legend'] });
    expect(out.child).toEqual({ sel: [], hid: ['costs'] });
  });
  it('starts fresh at every visit when preservation is off', async () => {
    const out = await run({ preserveState: false });
    expect(out.child).toEqual({ sel: ['EU|sales'], hid: ['costs'] });
  });
});

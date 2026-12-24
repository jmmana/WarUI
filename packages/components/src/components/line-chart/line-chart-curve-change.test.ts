import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const data = [10, 80, 20, 70].map((value, i) => ({ category: `${i}`, value }));

/** A chart with one series, after its first update. */
async function mount(props: Partial<WarLineChart> = {}) {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  const seen = vi.fn();
  chart.addEventListener('war-curve-change', (e) => {
    seen((e as CustomEvent<unknown>).detail);
  });
  return { chart, seen };
}

const getPath = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelector('path.line')!.getAttribute('d')!;

describe('curve change', () => {
  it('LINE-A03-F10 one dataset switches between modes', async () => {
    const { chart } = await mount({ animation: false });
    const seen = new Set<string>();
    for (const curve of [
      'linear',
      'monotoneX',
      'cardinal',
      'natural',
      'stepBefore',
      'stepAfter',
      'stepMiddle',
    ] as const) {
      chart.curve = curve;
      await chart.updateComplete;
      seen.add(getPath(chart));
    }
    expect(seen.size).toBe(7);
  });

  it('LINE-A03-F10 reports the series, the old curve and the new one', async () => {
    const { chart, seen } = await mount({ animation: false });
    chart.curve = 'natural';
    await chart.updateComplete;
    expect(seen.mock.calls).toEqual([
      [{ seriesId: 'value', from: 'linear', to: 'natural' }],
    ]);
    chart.curve = 'linear';
    await chart.updateComplete;
    expect(seen).toHaveBeenLastCalledWith({
      seriesId: 'value',
      from: 'natural',
      to: 'linear',
    });
    expect(getPath(chart)).not.toContain('C');
  });

  it('LINE-A03-F10 keeps the data, the axis and quiet when nothing changes', async () => {
    const { chart, seen } = await mount({ animation: false });
    const source = chart.data;
    const domain = chart.getAxis('y').getDomain();
    chart.curve = 'linear';
    chart.series = [{ yField: 'value', id: 'value' }];
    await chart.updateComplete;
    chart.curve = 'stepAfter';
    await chart.updateComplete;
    expect(chart.data).toBe(source);
    expect(chart.getAxis('y').getDomain()).toEqual(domain);
    expect(seen).toHaveBeenCalledTimes(1);
  });

  it('LINE-A03-F10 morphs within the duration and ends on the new path', async () => {
    const { chart } = await mount({ animation: { duration: 120 } });
    const before = getPath(chart);
    const start = performance.now();
    chart.curve = 'stepAfter';
    await chart.updateComplete;
    const during = getPath(chart);
    await vi.waitFor(() => expect(getPath(chart)).toContain('H'));
    const spent = performance.now() - start;
    expect(during).not.toContain('H');
    expect(before).not.toContain('H');
    expect(spent).toBeGreaterThanOrEqual(110);
    expect(spent).toBeLessThan(400);
  });

  it('LINE-A03-F10 takes the configured duration, within 50 ms', async () => {
    const { chart, seen } = await mount({ animation: { duration: 400 } });
    let now = 0;
    let frames: FrameRequestCallback[] = [];
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (step: FrameRequestCallback) =>
      frames.push(step),
    );
    const showAt = (time: number) => {
      now = time;
      const due = frames;
      frames = [];
      for (const step of due) step(time);
      return getPath(chart);
    };
    chart.curve = 'stepAfter';
    await chart.updateComplete;
    await vi.waitFor(() => expect(seen).toHaveBeenCalled());
    expect(showAt(16)).not.toContain('H');
    expect(showAt(350)).not.toContain('H');
    expect(showAt(450)).toContain('H');
  });

  it('LINE-A03-F10 jumps to the new path with reduced motion', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const { chart, seen } = await mount({ animation: { duration: 500 } });
    chart.curve = 'stepAfter';
    await chart.updateComplete;
    await vi.waitFor(() => expect(seen).toHaveBeenCalled());
    expect(getPath(chart)).toContain('H');
  });
});

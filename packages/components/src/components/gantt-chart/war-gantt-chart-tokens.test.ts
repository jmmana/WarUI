/** With normal loading, not `full.js`: the tokens come with the pane part. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

async function createPlain(props: Partial<WarGanttChart>) {
  const chart = document.createElement('war-gantt-chart');
  const tasks = [{ id: 'a', name: 'A', start: '2027-03-01', duration: 5 }];
  Object.assign(chart, { tasks, ...props });
  const ready = new Promise((done) =>
    chart.addEventListener('war-ready', done),
  );
  document.body.append(chart);
  await ready;
  await chart.updateComplete;
  return chart;
}

const getBody = (chart: WarGanttChart) =>
  chart.shadowRoot!.querySelector<HTMLElement>('.body')!.style.height;

describe('GANT-A01-F26 pixel snapping', () => {
  it('rounds rows to device pixels and follows the ratio', async () => {
    const changes: (() => void)[] = [];
    vi.stubGlobal('devicePixelRatio', 1.5);
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_: string, run: () => void) => changes.push(run),
      removeEventListener: () => {},
    }));
    const onDevicePixelRatioChange = vi.fn();
    const chart = await createPlain({
      rowHeight: 37,
      layout: { pixelSnapping: true },
      onDevicePixelRatioChange,
    });
    await vi.waitFor(() =>
      expect(Number.parseFloat(getBody(chart))).toBeCloseTo(56 / 1.5, 3),
    );
    vi.stubGlobal('devicePixelRatio', 2);
    changes.forEach((run) => run());
    expect(onDevicePixelRatioChange).toHaveBeenCalledWith({ ratio: 2 });
    await vi.waitFor(() => expect(getBody(chart)).toBe('37px'));
  });
});

describe('GANT-A01-F27 tokens and density', () => {
  it('takes rows from density and the token, the option winning', async () => {
    const chart = await createPlain({ layout: { density: 'compact' } });
    await vi.waitFor(() => expect(getBody(chart)).toBe('28px'));
    expect(chart.style.getPropertyValue('--tier-density')).toBe('20px');
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.matches('.token-probe') ? 50 : 0;
      },
    );
    chart.layout = {};
    await vi.waitFor(() => expect(getBody(chart)).toBe('50px'));
    expect(chart.style.getPropertyValue('--tier-density')).toBe('');
    chart.rowHeight = 40;
    await vi.waitFor(() => expect(getBody(chart)).toBe('40px'));
  });
});

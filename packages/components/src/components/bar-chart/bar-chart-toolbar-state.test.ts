import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createChartStateStore,
  decodeStateToken,
  deserializeState,
  encodeStateToken,
  stateToUrlParams,
  urlParamsToState,
} from './bar-chart-state.js';
import './war-bar-chart.js';
import type { WarBarChart } from './war-bar-chart.js';

const data = ['a', 'b', 'c', 'd'].map((category, i) => ({
  category,
  value: i + 1,
}));

async function mount(props: Partial<WarBarChart>) {
  const chart = document.createElement('war-bar-chart') as WarBarChart;
  Object.assign(chart, { data, width: 400, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  await chart.featuresReady;
  await chart.updateComplete;
  return chart;
}
const tool = (chart: WarBarChart, id: string) =>
  chart.shadowRoot!.querySelector<HTMLButtonElement>(`[data-tool="${id}"]`)!;

afterEach(() => document.body.replaceChildren());

describe('state helpers', () => {
  const state = { hidden: ['é'], viewport: { start: 1, end: 3 } };
  it('round-trips URL parameters and tokens', () => {
    expect(urlParamsToState(stateToUrlParams(state))).toEqual(state);
    expect(decodeStateToken(encodeStateToken(state))).toEqual(state);
  });
  it('drops bad slices and rejects them in strict mode', () => {
    const text = '{"v":1,"state":{"table":true,"__proto__x":1}}';
    expect(deserializeState(text).dropped).toEqual(['__proto__x']);
    expect(() => deserializeState(text, { strict: true })).toThrow(/Invalid/);
    expect(() => deserializeState('{')).toThrow(/JSON/);
  });
});

describe('toolbar', () => {
  it('zooms, resets and can be cancelled', async () => {
    const chart = await mount({ toolbar: true });
    expect(tool(chart, 'reset').disabled).toBe(true);
    tool(chart, 'zoomIn').click();
    await vi.waitFor(() =>
      expect(chart.zoomInfo.view).toEqual({ start: 1, end: 4 }),
    );
    await chart.updateComplete;
    expect(tool(chart, 'reset').disabled).toBe(false);
    chart.addEventListener('war-before-toolbar-action', (e) =>
      e.preventDefault(),
    );
    expect(await chart.runTool('dataTable')).toBe(false);
    expect(chart.showDataTable).toBe(false);
  });
  it('opens a menu on the bar under the pointer', async () => {
    const chart = await mount({ contextMenu: true });
    chart
      .shadowRoot!.querySelector('.bar')!
      .dispatchEvent(
        new MouseEvent('contextmenu', { bubbles: true, composed: true }),
      );
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('.war-menu')!.textContent).toContain(
      'a · Value · 1',
    );
  });
});

describe('state controller', () => {
  it('reports changes, undoes them and links charts', async () => {
    const store = createChartStateStore();
    const changes: string[][] = [];
    const chart = await mount({
      stateOptions: {
        store,
        onStateChange: (_, changed) => changes.push(changed),
      },
    });
    const other = await mount({ stateOptions: { store } });
    await chart.updateState({ orientation: 'horizontal' });
    expect(changes).toEqual([['orientation']]);
    await vi.waitFor(() => expect(other.orientation).toBe('horizontal'));
    expect(await chart.undoState()).toBe(true);
    expect(chart.orientation).toBe('vertical');
  });
  it('stays put when controlled', async () => {
    const onStateChange = vi.fn();
    const chart = await mount({
      stateOptions: { state: { table: false }, onStateChange },
    });
    chart.toggleDataTable();
    await vi.waitFor(() => expect(chart.showDataTable).toBe(false));
    expect(onStateChange).toHaveBeenCalledOnce();
  });
});

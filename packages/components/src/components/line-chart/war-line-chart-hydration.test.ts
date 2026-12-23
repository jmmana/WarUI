// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import type { LineChartParts } from './line-chart-parts.js';

// Lit tells server from browser by the build it resolves; one process plays both here.
const env = vi.hoisted(() => ({ isServer: false }));
vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  get isServer() {
    return env.isServer;
  },
}));

// Hydrate support must be in place before anything evaluates lit-element, so the rest is imported after it.
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
const { LitElement } = await import('lit');
const prototype = LitElement.prototype as unknown as Record<string, unknown>;
const hydratingRoot = prototype['createRenderRoot'];
const { renderToString } = await import('../../test-support/ssr-test.js');
// The server renderer replaces this hook; the client side of the test needs it back.
prototype['createRenderRoot'] = hydratingRoot;
const { WarLineChart: Chart } = await import('./war-line-chart.js');
const { linePartLoaders, lineParts } = await import('./line-chart-parts.js');

const realLoaders = { ...linePartLoaders };
const names = Object.keys(realLoaders) as (keyof LineChartParts)[];
const modules = await Promise.all(names.map((name) => realLoaders[name]()));

/** Forgets every loaded part, or puts all of them in place, as `full` does. */
function setParts(isLoaded: boolean): void {
  names.forEach((name, i) => {
    if (isLoaded) Object.assign(lineParts, { [name]: modules[i] });
    else delete lineParts[name];
  });
}

const data = [
  { category: 'a', value: 1 },
  { category: 'b', value: 3 },
  { category: 'c', value: 2 },
];
const marked = data.map((row) => ({ ...row, marker: { size: 9 } }));
const charts = {
  plain: {},
  width: { series: [{ yField: 'value', stroke: { width: 4 } }] },
  chartStroke: { stroke: { width: 4 } },
  chartMarkers: { data: marked },
  seriesMarkers: { series: [{ yField: 'value', data: marked }] },
  logAxis: { yAxis: { type: 'log' as const } },
  axisTitle: { yAxis: { title: 'Units', stripes: true } },
  threshold: {
    series: [
      {
        yField: 'value',
        stroke: {
          threshold: {
            value: 2,
            above: { color: 'var(--war-color-danger)', width: 4 },
            below: 'var(--war-color-primary)',
          },
        },
      },
    ],
  },
};
type ChartName = keyof typeof charts;

/** The server markup of each chart, as the normal entry and as `full` render it. */
const markup = new Map<string, string>();
for (const server of ['normal', 'full']) {
  for (const [name, props] of Object.entries(charts)) {
    setParts(server === 'full');
    env.isServer = true;
    const properties = { data, label: 'Sales', ...props };
    markup.set(
      `${server}-${name}`,
      await renderToString({ tag: 'war-line-chart', properties }),
    );
    env.isServer = false;
  }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 30));
const errors: unknown[] = [];
const collect = (event: PromiseRejectionEvent | ErrorEvent) =>
  errors.push('reason' in event ? event.reason : event.error);
window.addEventListener('unhandledrejection', collect);
window.addEventListener('error', collect);

afterEach(() => {
  Object.assign(linePartLoaders, realLoaders);
  document.body.replaceChildren();
  errors.length = 0;
});

/** Holds every download until released; `blocked` then fails it. */
function holdParts(chunk: 'slow' | 'blocked'): () => void {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  for (const name of names) {
    const real = realLoaders[name] as () => Promise<never>;
    Object.assign(linePartLoaders, {
      [name]: () =>
        gate.then(() => {
          if (chunk === 'blocked') throw new Error('offline');
          return real();
        }),
    });
  }
  return release;
}

let serial = 0;
/**
 * Hydrates server markup in a client that has no part yet. The properties are
 * set before the element is defined, as a framework does.
 */
function hydrate(server: string, name: ChartName): WarLineChart {
  setParts(false);
  const html = markup.get(`${server}-${name}`)!;
  const shadow = /<template[^>]*>([\s\S]*)<\/template>/.exec(html)![1]!;
  const tag = `war-line-chart-client-${++serial}`;
  const element = document.createElement(tag) as WarLineChart;
  element.attachShadow({ mode: 'open' }).innerHTML = shadow;
  Object.assign(element, { data, label: 'Sales', ...charts[name] });
  document.body.append(element);
  customElements.define(tag, class extends Chart {});
  return element;
}

const linesOf = (el: Element) =>
  el.shadowRoot!.querySelectorAll('path.line').length;

const markersOf = (el: Element) =>
  el.shadowRoot!.querySelectorAll('.series [part="marker"]').length;

const cases = ['normal', 'full'].flatMap((server) =>
  (Object.keys(charts) as ChartName[]).flatMap((name) =>
    (['slow', 'blocked'] as const).map((chunk) => [server, name, chunk]),
  ),
) as [string, ChartName, 'slow' | 'blocked'][];

describe('war-line-chart server rendering and hydration', () => {
  it.each(cases)(
    'keeps the line: %s server, %s chart, %s part',
    async (server, name, chunk) => {
      const release = holdParts(chunk);
      const chart = hydrate(server, name);
      const before = linesOf(chart);
      const seen: number[] = [];
      const markers = [markersOf(chart)];
      const watch = new MutationObserver(() => {
        seen.push(linesOf(chart));
        markers.push(markersOf(chart));
      });
      watch.observe(chart.shadowRoot!, { childList: true, subtree: true });
      await settle();
      seen.push(linesOf(chart));
      release();
      await settle();
      await chart.updateComplete;
      watch.disconnect();
      expect(errors).toEqual([]);
      // One picture: server markup is taken over or replaced, never doubled.
      expect(chart.shadowRoot!.querySelectorAll('.frame')).toHaveLength(1);
      expect(linesOf(chart)).toBeGreaterThan(0);
      // A record marker never replaces server markers with none while its code loads.
      if (name.endsWith('Markers') && server === 'full') {
        expect(before).toBeGreaterThan(0);
        expect(Math.min(...markers)).toBe(3);
      }
      // A server line is on screen at every step. The normal server entry has
      // no code for a threshold line or a log scale, so it has none to keep.
      const hasServerLine = !(
        server === 'normal' && ['threshold', 'logAxis'].includes(name)
      );
      expect(before > 0).toBe(hasServerLine);
      if (hasServerLine) expect(Math.min(...seen)).toBeGreaterThan(0);
      // The chart is live: it follows new data.
      const next = [...data, { category: 'd', value: 5 }];
      chart.data = next;
      if (name === 'seriesMarkers')
        chart.series = [{ yField: 'value', data: next }];
      await chart.updateComplete;
      expect(chart.shadowRoot!.querySelector('.axis-x')!.textContent).toContain(
        'd',
      );
    },
  );
});

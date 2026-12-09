import { createElement, act, createRef } from 'react';
import { createRequire } from 'node:module';
import { afterEach, expect, test } from 'vitest';
import { WarLineChart } from './generated/WarLineChart.js';
import '@warlockcode/warui/components/line-chart/war-line-chart';

const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
interface Root {
  render: (node: unknown) => void;
  unmount: () => void;
}
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => Root;
};
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const data = [
  { month: 'Jan', net: 40, cost: 20 },
  { month: 'Feb', net: 80, cost: null },
];
let root: Root | undefined;
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});
const mount = (props: Record<string, unknown>) => {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root!.render(createElement(WarLineChart, props)));
  return host;
};

test('LINE-A26-F02 passes every option as a property of the same name', async () => {
  const host = mount({
    data,
    categoryKey: 'month',
    series: [{ yField: 'net' }, { yField: 'cost' }],
    curve: 'monotoneX',
    animation: false,
    legend: false,
    theme: 'dark',
    yAxis: { min: 0 },
    'aria-label': 'Sales',
  });
  const el = host.querySelector('war-line-chart') as unknown as Record<
    string,
    unknown
  > &
    HTMLElement;
  expect(el.data).toBe(data);
  expect(el.curve).toBe('monotoneX');
  expect(el.animation).toBe(false);
  expect(el.legend).toBe(false);
  expect(el.theme).toBe('dark');
  expect(el.yAxis).toEqual({ min: 0 });
  expect((el.series as unknown[]).length).toBe(2);
});

test('LINE-A26-F02 keeps the same DOM node across prop changes and updates the chart', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  const ref = createRef<HTMLElement>();
  act(() =>
    root!.render(
      createElement(WarLineChart, {
        ref,
        data,
        categoryKey: 'month',
        valueKey: 'net',
        className: 'a',
        style: { width: 400 },
      }),
    ),
  );
  const first = host.querySelector('war-line-chart');
  act(() =>
    root!.render(
      createElement(WarLineChart, {
        ref,
        data: [...data, { month: 'Mar', net: 1 }],
        categoryKey: 'month',
        valueKey: 'net',
        className: 'b',
      }),
    ),
  );
  const next = host.querySelector('war-line-chart') as HTMLElement & {
    updateComplete: Promise<unknown>;
    categories: string[];
  };
  expect(next).toBe(first);
  expect(next.className).toBe('b');
  await next.updateComplete;
  expect(next.categories).toEqual(['Jan', 'Feb', 'Mar']);
  expect(ref.current).toBe(first);
});

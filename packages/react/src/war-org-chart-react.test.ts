import { act, createElement, createRef, StrictMode } from 'react';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';

// react-dom is only a dependency of the sample app; it shares this react instance.
const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => {
    render: (node: unknown) => void;
    unmount: () => void;
  };
};
import { WarOrgChart } from './generated/WarOrgChart.js';

test('ORGC-A10-F02 React adapter: data prop, ref and StrictMode', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const source = '../../components/src/components/org-chart/war-org-chart.js';
  await import(/* @vite-ignore */ source);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const ref = createRef<HTMLElement>();
  const view = (data: object[]) =>
    createElement(
      StrictMode,
      null,
      createElement(WarOrgChart, { ref, data } as never),
    );
  act(() => root.render(view([{ id: 'a', name: 'A' }])));
  const el = ref.current as HTMLElement & {
    updateComplete: Promise<unknown>;
    data: unknown[];
  };
  await el.updateComplete;
  expect(el.data).toHaveLength(1);
  act(() =>
    root.render(
      view([
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B', parent: 'a' },
      ]),
    ),
  );
  await el.updateComplete;
  expect(el.data).toHaveLength(2);
  act(() => root.unmount());
  host.remove();
});

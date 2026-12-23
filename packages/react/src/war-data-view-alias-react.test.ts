import { act, createElement, createRef } from 'react';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';
import { WarDataView } from './generated/WarDataView.js';

// react-dom is only a dependency of the sample app; it shares this react instance.
const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => { render: (node: unknown) => void; unmount: () => void };
};
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

test('an unset data view alias does not undo the property it stands for', async () => {
  const source = '../../components/src/components/data-view/war-data-view.js';
  await import(/* @vite-ignore */ source);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const ref = createRef<HTMLElement>();
  const dataProvider = { load: () => Promise.resolve({ items: [], total: 0 }) };
  const view = (props: Record<string, unknown>) => createElement(WarDataView, { ref, ...props });
  act(() => root.render(view({ dataProvider, optimistic: true })));
  const element = ref.current as HTMLElement & Record<string, unknown>;
  expect([element['dataProvider'], element['optimistic']]).toEqual([dataProvider, true]);
  // A second render with the aliases still unset.
  act(() => root.render(view({ dataProvider, optimistic: true, dataAdapter: undefined, optimisticUpdates: undefined })));
  expect([element['dataProvider'], element['optimistic']]).toEqual([dataProvider, true]);
  act(() => root.unmount());
  // Alone, an alias sets the property it stands for.
  const other = createRoot(host);
  const otherRef = createRef<HTMLElement>();
  act(() => other.render(createElement(WarDataView, { ref: otherRef, dataAdapter: dataProvider, optimisticUpdates: true })));
  const second = otherRef.current as HTMLElement & Record<string, unknown>;
  expect([second['dataProvider'], second['optimistic']]).toEqual([dataProvider, true]);
  act(() => other.unmount());
  host.remove();
});

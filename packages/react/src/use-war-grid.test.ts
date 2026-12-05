import { act, createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import {
  gridConformanceProps,
  runGridAdapterConformance,
  type GridAdapter,
  type GridAdapterHarness,
  type GridAdapterProps,
  type GridConformanceRow,
} from '@warlockcode/warui-core';
import { useLayoutEffect } from 'react';
import { useWarGrid } from './use-war-grid.js';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Props = GridAdapterProps<GridConformanceRow>;
/** Runs synchronous React work inside an awaited act(). */
const run = (work: () => void) =>
  act(() => {
    work();
    return Promise.resolve();
  });

function reactHarness(strict: boolean): GridAdapterHarness {
  return {
    name: strict ? 'react (StrictMode)' : 'react',
    async mount(props) {
      const container = document.createElement('div');
      document.body.append(container);
      const seen: GridAdapter<GridConformanceRow>[] = [];
      function Host({ options }: { options: Props }) {
        const grid = useWarGrid(options);
        useLayoutEffect(() => {
          if (!seen.includes(grid.adapter)) seen.push(grid.adapter);
        });
        return createElement('div', { ref: grid.ref });
      }
      const root = createRoot(container);
      const render = async (options: Props) => {
        const host = createElement(Host, { options });
        await run(() =>
          root.render(strict ? createElement(StrictMode, null, host) : host),
        );
      };
      await render(props);
      const adapter = seen.at(-1);
      if (!adapter) throw new Error('the hook did not commit');
      return {
        container,
        adapter,
        update: render,
        async unmount() {
          await run(() => root.unmount());
          container.remove();
        },
      };
    },
  };
}

afterEach(() => document.body.replaceChildren());

describe('useWarGrid (GRID-A01-F27)', () => {
  it('passes the shared conformance suite', async () => {
    const report = await runGridAdapterConformance(reactHarness(false));
    expect(report.results.filter((result) => !result.passed)).toEqual([]);
  });

  it('passes the suite under StrictMode with one core per mount', async () => {
    const report = await runGridAdapterConformance(reactHarness(true));
    expect(report.results.filter((result) => !result.passed)).toEqual([]);
    const mounted = await reactHarness(true).mount(gridConformanceProps());
    await mounted.adapter.settled();
    expect(mounted.adapter.getStats()).toMatchObject({
      coresCreated: 1,
      coresDisposed: 0,
    });
    expect(mounted.container.querySelectorAll('[role=grid]')).toHaveLength(1);
    await mounted.unmount();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mounted.adapter.isDisposed()).toBe(true);
  });

  it('exposes the view snapshot to React rendering', async () => {
    const container = document.createElement('div');
    document.body.append(container);
    function Host() {
      const grid = useWarGrid({ ...gridConformanceProps(), pageSize: 2 });
      return createElement(
        'div',
        null,
        createElement('div', { ref: grid.ref }),
        createElement('output', null, `${grid.view.rows.length} rows`),
      );
    }
    const root = createRoot(container);
    await run(() => root.render(createElement(Host)));
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)));
    expect(container.querySelector('output')?.textContent).toBe('2 rows');
    await run(() => root.unmount());
  });
});

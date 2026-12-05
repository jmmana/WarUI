import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGridAdapter, diffGridProps } from './adapter.js';
import {
  coreGridAdapterHarness,
  gridConformanceProps,
  runGridAdapterConformance,
  type GridAdapterHarness,
} from './conformance.js';
import type { GridAdapterView } from './dom-view.js';
import { defineWarGridView, type WarGridViewElement } from './element.js';

const flush = async () => {
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const PROP_KEYS = [
  'rows',
  'columns',
  'getRowId',
  'sort',
  'pageSize',
  'pageIndex',
  'selectionMode',
  'selection',
  'label',
] as const;

/** The Web Component binding driven through element properties only. */
function elementHarness(): GridAdapterHarness {
  const tag = defineWarGridView();
  return {
    name: 'web-component',
    mount(props) {
      const element = document.createElement(tag) as WarGridViewElement;
      Object.assign(element, props);
      document.body.append(element);
      return Promise.resolve({
        container: element,
        adapter: element.adapter as never,
        update(next) {
          for (const key of PROP_KEYS)
            (element as unknown as Record<string, unknown>)[key] = next[key];
          return Promise.resolve();
        },
        unmount() {
          element.remove();
          return Promise.resolve();
        },
      });
    },
  };
}

afterEach(() => document.body.replaceChildren());

describe('GRID-A01-F27 thin framework adapters over one core', () => {
  it('prop changes map to setOptions with minimal diffs', () => {
    const base = gridConformanceProps();
    expect(diffGridProps(base, gridConformanceProps())).toEqual({});
    expect(
      diffGridProps(base, {
        ...base,
        sort: [{ columnId: 'age', direction: 'asc' }],
      }),
    ).toEqual({ sort: [{ columnId: 'age', direction: 'asc' }] });
    const withSort = {
      ...base,
      sort: [{ columnId: 'age', direction: 'asc' as const }],
    };
    expect(
      diffGridProps(withSort, {
        ...withSort,
        sort: [{ columnId: 'age', direction: 'asc' }],
      }),
    ).toEqual({});
    expect(
      Object.keys(diffGridProps(base, { ...base, rows: [...base.rows] })),
    ).toEqual(['rows']);
    expect(diffGridProps({ ...base, pageSize: 2 }, base)).toEqual({
      pageSize: undefined,
    });
    expect(
      diffGridProps(
        { ...base, selection: ['r1'] },
        { ...base, selection: ['r1'] },
      ),
    ).toEqual({});

    const onPatch = vi.fn();
    const adapter = createGridAdapter(base, { onPatch });
    const api = adapter.getApi();
    const setSort = vi.spyOn(api, 'setSort');
    const setRows = vi.spyOn(api, 'setRows');
    adapter.update({
      ...base,
      sort: [{ columnId: 'name', direction: 'desc' }],
    });
    expect(setSort).toHaveBeenCalledTimes(1);
    expect(setRows).not.toHaveBeenCalled();
    expect(onPatch).toHaveBeenCalledTimes(1);
    adapter.dispose();
  });

  it('every adapter passes the shared conformance suite (core and Web Component)', async () => {
    for (const harness of [coreGridAdapterHarness(), elementHarness()]) {
      const report = await runGridAdapterConformance(harness);
      expect(
        report.results.filter((result) => !result.passed),
        harness.name,
      ).toEqual([]);
      expect(report.results).toHaveLength(8);
    }
  });

  it('adapters dispose the core on unmount', async () => {
    const container = document.createElement('div');
    const adapter = createGridAdapter(gridConformanceProps());
    await adapter.attach(container);
    const api = adapter.getApi();
    adapter.detach();
    expect(api.isDisposed()).toBe(false);
    await flush();
    expect(adapter.isDisposed()).toBe(true);
    expect(api.isDisposed()).toBe(true);
    expect(container.children).toHaveLength(0);
    expect(() => adapter.getApi()).toThrow(/disposed/);
  });

  it('survives a StrictMode-style double mount with one core', async () => {
    const container = document.createElement('div');
    const adapter = createGridAdapter(gridConformanceProps());
    void adapter.attach(container);
    adapter.detach();
    void adapter.attach(container);
    await flush();
    expect(adapter.isDisposed()).toBe(false);
    expect(adapter.getStats()).toMatchObject({
      coresCreated: 1,
      coresDisposed: 0,
    });
    expect(container.querySelectorAll('[role=grid]')).toHaveLength(1);
    adapter.dispose();
  });

  it('keeps the same core when the custom element moves within the DOM', async () => {
    const tag = defineWarGridView();
    const element = document.createElement(tag) as WarGridViewElement;
    Object.assign(element, gridConformanceProps());
    const first = document.createElement('section');
    const second = document.createElement('section');
    document.body.append(first, second);
    first.append(element);
    await element.adapter.settled();
    const id = element.adapter.getApi().getInstanceId();
    element.adapter.getApi().setSelection(['r2']);
    second.append(element);
    await flush();
    expect(element.adapter.isDisposed()).toBe(false);
    expect(element.adapter.getApi().getInstanceId()).toBe(id);
    expect(element.adapter.getView().selection).toEqual(['r2']);
    expect(element.querySelectorAll('[role=grid]')).toHaveLength(1);
    const adapter = element.adapter;
    element.remove();
    await flush();
    expect(adapter.isDisposed()).toBe(true);
    // Reconnecting later starts a fresh core from the same properties.
    second.append(element);
    await element.adapter.settled();
    expect(element.adapter.getView().rows).toHaveLength(5);
  });

  it('pauses notifications while deactivated and flushes on reactivation', async () => {
    const adapter = createGridAdapter(gridConformanceProps());
    await adapter.attach(document.createElement('div'));
    const listener = vi.fn<(view: GridAdapterView) => void>();
    adapter.subscribe(listener);
    adapter.setActive(false);
    adapter.update({ ...gridConformanceProps(), pageSize: 2 });
    await adapter.settled();
    expect(listener).not.toHaveBeenCalled();
    adapter.setActive(true);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0].rows).toHaveLength(2);
    adapter.dispose();
  });

  it('maps attributes and labels without touching grid logic', async () => {
    const tag = defineWarGridView();
    const element = document.createElement(tag) as WarGridViewElement;
    Object.assign(element, gridConformanceProps());
    element.setAttribute('page-size', '2');
    element.setAttribute('label', 'Team');
    const changes = vi.fn();
    element.addEventListener('war-grid-view-change', changes);
    document.body.append(element);
    await element.adapter.settled();
    expect(element.adapter.getView().rows).toHaveLength(2);
    expect(
      element.querySelector('[role=grid]')?.getAttribute('aria-label'),
    ).toBe('Team');
    element.setAttribute('selection-mode', 'none');
    await element.adapter.settled();
    expect(element.querySelector('[role=row][aria-selected]')).toBeNull();
    expect(changes).toHaveBeenCalled();
    expect(defineWarGridView()).toBe(tag);
  });
});

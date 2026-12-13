/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(
  props: Record<string, unknown> = {},
  rows = 6,
): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
  }));
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A12 state', () => {
  it('DATA-A12-F01 round-trips getState and setState and emits events', async () => {
    const element = await make({ layout: 'list', selectedKeys: [2] }, 8);
    element.setSort({ field: 'name', direction: 'desc' });
    element.setSearch('Item', 'api');
    await element.updateComplete;
    const state = element.getState();
    expect(state.v).toBe(1);
    expect(state.sort).toEqual([{ field: 'name', direction: 'desc' }]);
    expect(state.filters?.search).toBe('Item');
    expect(state.selection?.keys).toEqual([2]);
    const restored: any[] = [];
    const other = await make({ layout: 'grid' }, 8);
    other.addEventListener('war-state-restored', (event) =>
      restored.push((event as CustomEvent).detail),
    );
    other.setState(JSON.parse(JSON.stringify(state)));
    await other.updateComplete;
    expect(other.layout).toBe('list');
    expect(other.selectedKeys).toEqual([2]);
    expect(other.getSort()[0]?.direction).toBe('desc');
    expect(restored[0].slices).toContain('sort');
    expect(other.setState({ v: 2 } as never)).toEqual([]);
  });
  it('DATA-A12-F02 includes and excludes slices', async () => {
    const element = await make({ selectedKeys: [1] });
    const only = element.getState({ include: ['selection'] });
    expect(Object.keys(only).sort()).toEqual(['selection', 'v']);
    const without = element.getState({
      exclude: ['scroll', 'selection', 'page'],
    });
    expect(without.selection).toBeUndefined();
    expect(without.layout).toBeDefined();
    const target = await make({ selectedKeys: [] });
    expect(
      target.setState(
        {
          v: 1,
          selection: { keys: [3] },
          layout: { layout: 'grid', density: 'compact' },
        },
        { include: ['selection'] },
      ),
    ).toEqual(['selection']);
    expect(target.selectedKeys).toEqual([3]);
    expect(target.layout).not.toBe('grid');
    const watched = await make({
      stateOptions: { slices: ['selection', 'sort'] },
    });
    const changes: any[] = [];
    watched.addEventListener('war-state-change', (event) =>
      changes.push((event as CustomEvent).detail.changed),
    );
    watched.selectedKeys = [4];
    await watched.updateComplete;
    expect(changes).toEqual([['selection']]);
  });
});

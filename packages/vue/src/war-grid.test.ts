import {
  createApp,
  defineComponent,
  h,
  KeepAlive,
  nextTick,
  shallowRef,
  type App,
} from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarGrid as WarGridElement } from '@warlockcode/warui';
import '@warlockcode/warui-core/grid/full';
import { WarGrid } from './war-grid.js';

const columns = [
  { id: 'name', field: 'name', header: 'Name' },
  { id: 'age', field: 'age', header: 'Age' },
];
const rowData = [
  { id: 1, name: 'Ada', age: 36 },
  { id: 2, name: 'Grace', age: 45 },
  { id: 3, name: 'Alan', age: 41 },
];

let app: App | undefined;
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

async function mount(render: () => unknown): Promise<WarGridElement> {
  const container = document.createElement('div');
  document.body.append(container);
  app = createApp(defineComponent({ setup: () => render as () => null }));
  app.mount(container);
  await nextTick();
  await flush();
  return container.querySelector('war-grid') as WarGridElement;
}
const names = (grid: Element) =>
  [...grid.querySelectorAll('[role=row][data-row]')].map(
    (row) => row.querySelector('[role=gridcell]')?.textContent,
  );

afterEach(() => {
  app?.unmount();
  document.body.replaceChildren();
});

describe('Vue WarGrid', () => {
  it('draws the real grid with paging, filtering and events', async () => {
    const quick = shallowRef('');
    const seen: number[] = [];
    const grid = await mount(() =>
      h(WarGrid, {
        columns,
        rowData,
        pageSize: 2,
        filterable: true,
        quickFilter: quick.value,
        height: 300,
        onFilterChange: (event: CustomEvent<{ rowCount: number }>) =>
          seen.push(event.detail.rowCount),
      }),
    );
    expect(names(grid)).toEqual(['Ada', 'Grace']);
    expect(grid.querySelectorAll('input[type=search]')).toHaveLength(2);
    expect(grid.querySelector('.wg-pager')).not.toBeNull();
    quick.value = 'alan';
    await nextTick();
    await flush();
    expect(names(grid)).toEqual(['Alan']);
    expect(seen).toEqual([1]);
  });

  it('forwards caption, grouping, density and column virtualization', async () => {
    const grid = await mount(() =>
      h(WarGrid, {
        columns,
        rowData,
        caption: 'People',
        density: 'compact',
        columnVirtualization: true,
        grouping: { groupBy: ['age'] },
      }),
    );
    expect(grid.textContent).toContain('People');
    expect(grid.getAttribute('density')).toBe('compact');
    expect(grid.hasAttribute('column-virtualization')).toBe(true);
    // The grouping code loads on demand.
    await vi.waitFor(() => expect(grid.groupingApi).toBeDefined());
  });

  it('keeps the sort across KeepAlive and disposes the grid on unmount', async () => {
    const show = shallowRef(true);
    await mount(() =>
      h(KeepAlive, null, [
        show.value ? h(WarGrid, { columns, rowData }) : h('p', 'Other'),
      ]),
    );
    const grid = () => document.querySelector('war-grid') as WarGridElement;
    grid().api?.setSort([{ columnId: 'age', direction: 'desc' }]);
    show.value = false;
    await nextTick();
    expect(grid()).toBeNull();
    show.value = true;
    await nextTick();
    await flush();
    expect(names(grid())).toEqual(['Grace', 'Alan', 'Ada']);
    const api = grid().api;
    app?.unmount();
    app = undefined;
    expect(api?.isDisposed()).toBe(true);
  });
});

import { act, createElement, createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarGrid as WarGridElement } from '@warlockcode/warui';
import { WarGrid, type WarGridProps, type WarGridRef } from './war-grid.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const columns = [
  { id: 'name', field: 'name', headerName: 'Person' },
  { id: 'age', field: 'age', header: 'Age' },
];
const rowData = [
  { key: 'a', name: 'Ada', age: 36 },
  { key: 'g', name: 'Grace', age: 45 },
  { key: 'n', name: 'Alan', age: 41 },
];

let unmount = () => {};
afterEach(() => {
  unmount();
  unmount = () => {};
  document.body.replaceChildren();
});

function mount(props: WarGridProps) {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const ref = createRef<Exclude<WarGridRef, null>>();
  const render = (next: WarGridProps) =>
    act(() => root.render(createElement(WarGrid, { ...next, ref })));
  render(props);
  unmount = () => act(() => root.unmount());
  return { render, grid: () => ref.current as WarGridElement };
}
/** The view redraws on the next task. */
const drawn = () => new Promise((resolve) => setTimeout(resolve, 20));
const names = (grid: Element) =>
  [...grid.querySelectorAll('[role=row][data-row]')].map(
    (row) => row.querySelector('[role=gridcell]')?.textContent,
  );

describe('React WarGrid', () => {
  it('draws the real grid with paging, filter boxes and events', async () => {
    const pages: number[] = [];
    const counts: number[] = [];
    const props: WarGridProps = {
      columns,
      rowData,
      pageSize: 2,
      filterable: true,
      height: 300,
      onPageChange: (event) => pages.push(event.detail.pageIndex),
      onFilterChange: (event) => counts.push(event.detail.rowCount),
    };
    const { render, grid } = mount(props);
    await drawn();
    expect(names(grid())).toEqual(['Ada', 'Grace']);
    expect(grid().textContent).toContain('Person');
    expect(grid().querySelectorAll('input[type=search]')).toHaveLength(2);
    act(() => void (grid().pageIndex = 1));
    await drawn();
    expect(names(grid())).toEqual(['Alan']);
    expect(pages.at(-1)).toBe(1);
    render({ ...props, filterModel: { name: 'ada' } });
    await drawn();
    expect(names(grid())).toEqual(['Ada']);
    render({ ...props, filterModel: { name: 'ada' } });
    expect(counts).toEqual([]);
    const box = grid().querySelector('input') as HTMLInputElement;
    box.value = 'ad';
    act(() => void box.dispatchEvent(new Event('input')));
    expect(counts).toEqual([1]);
    render({ ...props, filterModel: {}, quickFilter: 'grace' });
    await drawn();
    expect(names(grid())).toEqual(['Grace']);
  });

  it('forwards caption, grouping, density and column virtualization', async () => {
    const { grid } = mount({
      columns,
      rowData,
      caption: 'People',
      density: 'compact',
      columnVirtualization: true,
      grouping: { groupBy: ['age'] },
    });
    await drawn();
    expect(grid().textContent).toContain('People');
    expect(grid().getAttribute('density')).toBe('compact');
    expect(grid().hasAttribute('column-virtualization')).toBe(true);
    // The grouping code loads on demand.
    await vi.waitFor(() => expect(grid().groupingApi).toBeDefined());
  });

  it('keeps one grid across renders with an inline getRowId', () => {
    const props = (title: string): WarGridProps => ({
      columns,
      rowData,
      title,
      getRowId: (row) => String(row['key']),
    });
    const { render, grid } = mount(props('one'));
    const api = grid().api;
    expect(api?.getRowNode('g')).toBeDefined();
    render(props('two'));
    expect(grid().api).toBe(api);
  });
});

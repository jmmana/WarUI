import {
  attachColumnLayout,
  type ColumnLayoutOptions,
  type LayoutColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemoOptions } from './index.js';
import { createPeople, peopleColumns, type Person } from './people.js';

export const layoutColumns = (
  overrides: Record<string, Partial<LayoutColumn>> = {},
): LayoutColumn[] =>
  peopleColumns.map((c) => ({
    id: c.id,
    header: c.header,
    width: c.width,
    ...overrides[c.id],
  }));

export interface ColumnDemoOptions {
  readonly columns?: readonly LayoutColumn[];
  readonly layout?: Omit<ColumnLayoutOptions, 'columns' | 'onEvent'>;
  readonly view?: Partial<GridDemoOptions<Person>>;
  /** Show the group header band above the grid. */
  readonly groups?: boolean;
}

/** A real people grid whose columns are owned by `attachColumnLayout`. */
export function mountColumnDemo(
  target: HTMLElement,
  options: ColumnDemoOptions = {},
) {
  const demo = mountGridDemo<Person>(target, {
    label: 'People',
    selection: 'none',
    editable: [],
    height: 320,
    ...options.view,
    props: {},
  });
  const element = demo.view.element.closest(
    'war-grid',
  ) as WarGridElement<Person>;
  const state = demo.code('Column state');
  const events = demo.log('Column event log', 'Events');
  const rows = createPeople(200);
  const binding = attachColumnLayout<Person>(element, {
    rows,
    columnDefs: peopleColumns,
    columns: options.columns ?? layoutColumns(),
    getRowId: (row) => String(row.id),
    ...(options.layout && { layout: options.layout }),
    ...(options.groups && { groups: true }),
    onEvent: (event) =>
      events.add(`${event.type} ${event.columns.join(',')} (${event.source})`),
  });
  const { layout } = binding;
  binding.after(() => {
    state.textContent = layout
      .visible()
      .map((c) => `${c.id}:${c.width}${c.pinned ? `:${c.pinned}` : ''}`)
      .join('\n');
  });
  const picker = (label: string, onChange: (id: string) => void = () => {}) =>
    demo.select(
      label,
      layout.all().map((c) => [c.id, c.header] as const),
      onChange,
      'name',
    );
  return Object.assign(binding, {
    demo,
    picker,
    gridEl: binding.gridElement,
  });
}

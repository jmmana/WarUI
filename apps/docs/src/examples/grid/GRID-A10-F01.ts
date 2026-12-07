import { createColumnFilters, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Ticket {
  id: number;
  subject: string;
  priority: string;
  owner: string;
  created: string;
}

const priorities = ['low', 'normal', 'high', 'urgent'];
const owners = ['Ana', 'Ben', 'Carla', 'Dev'];
const subjects = ['Printer jam', 'Login fails', 'Refund request', 'Slow sync'];
const tickets: Ticket[] = Array.from({ length: 200 }, (_, i) => ({
  id: i + 1,
  subject: `${subjects[i % subjects.length]} #${i + 1}`,
  priority: priorities[(i * 7) % priorities.length] ?? 'low',
  owner: owners[(i * 3) % owners.length] ?? 'Ana',
  created: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
}));

const headers = {
  id: 'ID',
  subject: 'Subject',
  priority: 'Priority',
  owner: 'Owner',
  created: 'Created',
} as const;
type ColumnId = keyof typeof headers;
const ids = Object.keys(headers) as ColumnId[];

const source = `const grid = createGrid({ rows: tickets, columns });
const filters = createColumnFilters(grid, {
  enableFiltering: true,
  showFilterRow: true,
  columnDefs: [{ id: 'id', filterable: false }],
  onFilterChanged: ({ filters, displayedRowCount }) => announce(displayedRowCount),
});
filters.setFilter('priority', 'urgent');
filters.getDisplayedRowCount();`;

export default {
  featureId: 'GRID-A10-F01',
  title: 'Column filtering with a filter row',
  description:
    'An opt-in filter row renders one filter input under each filterable column header and narrows the rows by contained text.',
  expectedBehavior:
    'Typing into a column filter narrows the rows to those whose cell contains the text. Turning off enableFiltering hides the filter row and restores all rows. The ID column is not filterable and shows an empty, inert filter cell.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createColumnFilters',
      description: 'Creates the per-column filter controller for a grid.',
    },
    {
      kind: 'Option',
      name: 'enableFiltering',
      description: 'Master switch. Defaults to false.',
    },
    {
      kind: 'Option',
      name: 'showFilterRow',
      description: 'Shows the filter row while filtering is enabled.',
    },
    {
      kind: 'Option',
      name: 'columnDefs[].filterable',
      description: 'Set false to exclude a column. Defaults to true.',
    },
    {
      kind: 'Callback',
      name: 'onFilterChanged',
      description: 'Fires once per committed filter change.',
    },
    {
      kind: 'Method',
      name: 'getDisplayedRowCount',
      description: 'Number of rows that pass the filters.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const grid = createGrid<Ticket>({
      rows: tickets,
      columns: ids.map((id) => ({
        id,
        field: id,
        header: headers[id],
        width: id === 'id' ? 80 : 190,
      })),
      getRowId: (row) => row.id,
    });
    let demoRef: ReturnType<typeof mountGridDemo<Ticket>> | undefined;
    const filters = createColumnFilters(grid, {
      enableFiltering: true,
      showFilterRow: true,
      columnDefs: ids.map((id) => ({
        id,
        headerName: headers[id],
        filterable: id !== 'id',
      })),
      onFilterChanged: () => update(),
    });
    const inputs = new Map<string, HTMLInputElement>();
    const demo = mountGridDemo(target, {
      grid,
      label: 'Tickets',
      selection: 'none',
      editable: [],
      emptyText: 'No rows match the current filter',
      headerExtras: (columnId) => {
        const cell = filters
          .getFilterRow()
          .find((c) => c.columnId === columnId);
        if (!cell?.filterable) return undefined;
        let input = inputs.get(columnId);
        if (!input) {
          input = doc.createElement('input');
          input.type = 'search';
          input.placeholder = 'Filter';
          input.addEventListener('input', () =>
            filters.setFilter(columnId, input?.value ?? ''),
          );
          inputs.set(columnId, input);
        }
        input.setAttribute('aria-label', cell.label);
        if (input.value !== cell.value) input.value = cell.value;
        return input;
      },
    });
    demoRef = demo;
    const readout = demo.output('Filter result', '', 'Filter result');
    function update() {
      readout.value = `${filters.getDisplayedRowCount()} of ${grid.getState().rows.length} rows`;
      demoRef?.refresh();
    }
    demo.toggle('Enable filtering', true, (on) => {
      filters.setEnableFiltering(on);
      update();
    });
    demo.toggle('Show filter row', true, (on) => {
      filters.setShowFilterRow(on);
      update();
    });
    for (const id of ids)
      demo.toggle(`${headers[id]} filterable`, id !== 'id', (on) => {
        filters.setColumnFilterable(id, on);
        update();
      });
    update();
  },
} satisfies Example;

import { createColumnFilters, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
      columns: ids.map((id) => ({ id, field: id })),
      getRowId: (row) => row.id,
    });
    const filters = createColumnFilters(grid, {
      enableFiltering: true,
      showFilterRow: true,
      columnDefs: ids.map((id) => ({
        id,
        headerName: headers[id],
        filterable: id !== 'id',
      })),
      onFilterChanged: () => renderBody(),
    });

    const check = (label: string, checked: boolean) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      const wrap = doc.createElement('label');
      wrap.append(input, ` ${label}`);
      return { input, wrap };
    };
    const enable = check('Enable filtering', true);
    const showRow = check('Show filter row', true);
    const perColumn = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Filterable columns';
    perColumn.append(legend);
    const columnChecks = ids.map((id) => {
      const c = check(`${headers[id]} filterable`, id !== 'id');
      c.input.addEventListener('change', () => {
        filters.setColumnFilterable(id, c.input.checked);
        renderHead();
        renderBody();
      });
      perColumn.append(c.wrap);
      return c;
    });
    void columnChecks;
    const readout = doc.createElement('output');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-live', 'polite');
    readout.setAttribute('aria-label', 'Filter result');
    const table = doc.createElement('div');
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-label', 'Tickets');
    const head = doc.createElement('div');
    head.setAttribute('role', 'rowgroup');
    const body = doc.createElement('div');
    body.setAttribute('role', 'rowgroup');
    body.style.cssText = 'max-height:260px;overflow:auto';
    const empty = doc.createElement('p');
    empty.setAttribute('role', 'status');
    table.append(head, body);

    const rowEl = (...cells: HTMLElement[]) => {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.style.cssText =
        'display:grid;grid-template-columns:3rem repeat(4,1fr)';
      row.append(...cells);
      return row;
    };
    const cell = (role: string, text: string) => {
      const el = doc.createElement('div');
      el.setAttribute('role', role);
      el.textContent = text;
      el.style.cssText =
        'padding:2px 6px;overflow:hidden;text-overflow:ellipsis';
      return el;
    };
    const renderHead = () => {
      const header = rowEl(
        ...ids.map((id) => cell('columnheader', headers[id])),
      );
      const filterRow = filters.getFilterRow();
      head.replaceChildren(header);
      if (!filterRow.length) return;
      head.append(
        rowEl(
          ...filterRow.map((c) => {
            const holder = cell('gridcell', '');
            if (!c.filterable) return holder;
            const input = doc.createElement('input');
            input.type = 'search';
            input.setAttribute('aria-label', c.label);
            input.placeholder = 'Filter';
            input.value = c.value;
            input.style.cssText =
              'width:100%;min-width:0;text-overflow:ellipsis';
            input.addEventListener('input', () =>
              filters.setFilter(c.columnId, input.value),
            );
            holder.append(input);
            return holder;
          }),
        ),
      );
    };
    const renderBody = () => {
      const rows = grid.getVisibleRows();
      body.replaceChildren(
        ...rows.map((t) =>
          rowEl(...ids.map((id) => cell('gridcell', String(t[id])))),
        ),
      );
      const total = grid.getState().rows.length;
      table.setAttribute('aria-rowcount', String(rows.length + 1));
      readout.value = `${filters.getDisplayedRowCount()} of ${total} rows`;
      empty.textContent = rows.length ? '' : 'No rows match the current filter';
    };
    enable.input.addEventListener('change', () => {
      filters.setEnableFiltering(enable.input.checked);
      renderHead();
      renderBody();
    });
    showRow.input.addEventListener('change', () => {
      filters.setShowFilterRow(showRow.input.checked);
      renderHead();
    });
    target.append(enable.wrap, showRow.wrap, perColumn, readout, table, empty);
    renderHead();
    renderBody();
  },
} satisfies Example;

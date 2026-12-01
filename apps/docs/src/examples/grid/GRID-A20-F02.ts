import { createGrid, type GridExportScope } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const rows = Array.from({ length: 500 }, (_, index) => ({
  id: index + 1,
  status: index % 2 === 0 ? 'Escalated' : 'Open',
}));
const source = `grid.getExportRowCount('selected');
grid.exportData({ format: 'csv', scope: 'selected', fileName: 'tickets' });`;

export default {
  featureId: 'GRID-A20-F02',
  title: 'CSV export scope',
  description: 'Choose which tickets to download.',
  expectedBehavior:
    'The download contains exactly the number of tickets shown in the preview.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'scope',
      type: "'all' | 'filtered' | 'visible' | 'selected'",
    },
    {
      kind: 'Method',
      name: 'getExportRowCount',
      type: '(scope?: GridExportScope) => number',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const grid = createGrid({
      rows,
      getRowId: (row) => row.id,
      columns: [
        { id: 'id', field: 'id' },
        { id: 'status', field: 'status' },
      ],
      batching: 'sync',
    });
    grid.setSelection(['1', '2', '3', '4', '5']);

    const scopes = doc.createElement('fieldset');
    scopes.setAttribute('role', 'radiogroup');
    scopes.setAttribute('aria-label', 'Export scope');
    scopes.setAttribute('aria-describedby', 'export-scope-count');
    const count = doc.createElement('p');
    count.id = 'export-scope-count';
    count.setAttribute('role', 'status');
    const tickets = doc.createElement('ol');
    tickets.setAttribute('aria-label', 'Tickets on current page');
    const filterLabel = doc.createElement('label');
    const filter = doc.createElement('input');
    filter.type = 'checkbox';
    filter.checked = true;
    filterLabel.append(filter, ' Escalated only');

    const pageLabel = doc.createElement('label');
    const page = doc.createElement('select');
    pageLabel.append('Page ', page);

    let scope: GridExportScope = 'visible';
    function refresh() {
      const pageCount = filter.checked ? 10 : 20;
      const pageIndex = Math.min(Number(page.value), pageCount - 1);
      page.replaceChildren(
        ...Array.from({ length: pageCount }, (_, index) => {
          const option = doc.createElement('option');
          option.value = String(index);
          option.textContent = String(index + 1);
          return option;
        }),
      );
      page.value = String(pageIndex);
      grid.setPipeline({
        pageIndex,
        pageSize: 25,
        ...(filter.checked && { filter: (row) => row.status === 'Escalated' }),
      });
      count.textContent = `${grid.getExportRowCount(scope)} rows to export`;
      tickets.replaceChildren(
        ...grid.getVisibleRows().map((row) => {
          const item = doc.createElement('li');
          item.textContent = `Ticket ${row.id} · ${row.status}`;
          return item;
        }),
      );
    }

    for (const option of ['all', 'filtered', 'visible', 'selected'] as const) {
      const label = doc.createElement('label');
      const radio = doc.createElement('input');
      radio.type = 'radio';
      radio.name = 'export-scope';
      radio.checked = option === scope;
      radio.addEventListener('change', () => {
        scope = option;
        count.textContent = `${grid.getExportRowCount(scope)} rows to export`;
      });
      label.append(radio, option);
      scopes.append(label);
    }
    filter.addEventListener('change', refresh);
    page.addEventListener('change', refresh);
    refresh();
    target.append(
      scopes,
      count,
      filterLabel,
      pageLabel,
      action(doc, 'Export CSV', () => {
        grid.exportData({ format: 'csv', scope, fileName: 'tickets' });
      }),
      tickets,
    );
  },
} satisfies Example;

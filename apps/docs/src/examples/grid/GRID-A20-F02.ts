import { createGrid, type GridExportScope } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    const grid = createGrid({
      rows,
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      columns: [
        { id: 'id', field: 'id', header: 'Ticket' },
        { id: 'status', field: 'status', header: 'Status' },
      ],
      batching: 'sync',
    });
    grid.setSelection(['1', '2', '3', '4', '5']);
    const demo = mountGridDemo(target, {
      grid,
      label: 'Tickets',
      editable: [],
      height: 360,
    });

    let scope: GridExportScope = 'visible';
    let escalated = true;
    let pageIndex = 0;
    demo.select(
      'Export scope',
      (['all', 'filtered', 'visible', 'selected'] as const).map(
        (option) => [option, option] as const,
      ),
      (value) => {
        scope = value as GridExportScope;
        update();
      },
      scope,
    );
    demo.toggle('Escalated only', true, (on) => {
      escalated = on;
      update();
    });
    const pageSelect = demo.select(
      'Page',
      [['0', '1']],
      (value) => {
        pageIndex = Number(value);
        update();
      },
      '0',
    );
    const count = demo.output('Rows to export', '', 'Export');
    demo.button(
      'Export CSV',
      () => {
        grid.exportData({ format: 'csv', scope, fileName: 'tickets' });
      },
      { primary: true },
    );

    function update() {
      const pageCount = escalated ? 10 : 20;
      pageIndex = Math.min(pageIndex, pageCount - 1);
      pageSelect.replaceChildren(
        ...Array.from(
          { length: pageCount },
          (_, index) => new Option(String(index + 1), String(index)),
        ),
      );
      pageSelect.value = String(pageIndex);
      grid.setPipeline({
        pageIndex,
        pageSize: 25,
        ...(escalated && { filter: (row) => row.status === 'Escalated' }),
      });
      count.value = `${grid.getExportRowCount(scope)} rows to export`;
      demo.refresh();
    }
    update();
  },
} satisfies Example;

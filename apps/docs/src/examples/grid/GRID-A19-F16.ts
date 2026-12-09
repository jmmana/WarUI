import { createRowHeights, estimateRowHeight } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createRowHeights,
  defineWarGrid,
  estimateRowHeight,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const pageColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
];
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const rows = pageRows.slice(0, 60).map((row) => ({
  ...row,
  subject: \`Note \${row.id} \${'with more detail '.repeat((row.id % 4) * 3)}\`,
}));
const heights = createRowHeights<(typeof rows)[number]>({
  getRowId: (row) => row.id,
  getRowHeight: (row) => estimateRowHeight(row.subject, 220),
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = rows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.viewOptions = {
  rowHeight: (row) => heights.getRowHeight(row),
  renderCell: (host, _row, columnId, value) => {
    if (columnId !== 'subject') return false;
    host.style.whiteSpace = 'normal';
    host.textContent = String(value);
    return true;
  },
};
target.append(warGrid);
addButton('Row 1 at 120px', () => {
  heights.setRowHeight('1', 120);
  warGrid.refresh();
});
addButton('Reset heights', () => {
  heights.resetRowHeights();
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A19-F16',
  title: 'Auto row height and row height API',
  description:
    'Measures rows to fit wrapped or multi-line content and exposes methods to set or reset row heights at runtime. Content-driven layouts then stay correct after edits, resizes or font loading.',
  expectedBehavior:
    'Long notes get taller rows; the buttons set and reset a height.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'estimateRowHeight',
      description: 'Height that fits wrapped text.',
    },
    { kind: 'Method', name: 'setRowHeight', description: 'Overrides one row.' },
    {
      kind: 'Method',
      name: 'resetRowHeights',
      description: 'Removes overrides.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = pageRows.slice(0, 60).map((row) => ({
      ...row,
      subject: `Note ${row.id} ${'with more detail '.repeat((row.id % 4) * 3)}`,
    }));
    const heights = createRowHeights<(typeof rows)[number]>({
      getRowId: (row) => row.id,
      getRowHeight: (row) => estimateRowHeight(row.subject, 220),
    });
    const { demo } = mountPageDemo(target, {
      rows,
      view: {
        rowHeight: (row) => heights.getRowHeight(row),
        renderCell: (host, _row, columnId, value) => {
          if (columnId !== 'subject') return false;
          host.style.whiteSpace = 'normal';
          host.textContent = String(value);
          return true;
        },
      },
    });
    demo.button('Row 1 at 120px', () => {
      heights.setRowHeight('1', 120);
      demo.refresh();
    });
    demo.button('Reset heights', () => {
      heights.resetRowHeights();
      demo.refresh();
    });
  },
} satisfies Example;

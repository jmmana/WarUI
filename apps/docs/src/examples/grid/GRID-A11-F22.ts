import { findGridCell, restoreFocusPosition } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  findGridCell,
  restoreFocusPosition,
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
let focused = { rowId: '1', rowIndex: 0, col: 1 };
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.viewOptions = {
  onActiveCellChange: (cell) => {
    if (cell?.rowId)
      focused = {
        rowId: cell.rowId,
        rowIndex: cell.rowIndex,
        col: cell.colIndex,
      };
  },
};
target.append(warGrid, panel);
const where = addOutput('Restored focus', 'Focus a cell, then press a button');
const apply = (rows: readonly (typeof pageRows)[number][]) => {
  warGrid.api?.setRows(rows);
  warGrid.refresh();
  const next = restoreFocusPosition(
    focused,
    rows.map((row) => String(row.id)),
  );
  if (!next) return;
  warGrid.view!.scrollToRow(next.row);
  warGrid.refresh();
  findGridCell(warGrid.view!.gridElement, next)?.focus();
  where.textContent = \`row \${next.row + 1} (id \${rows[next.row]?.id})\`;
};
addButton('Reverse rows', () =>
  apply([...warGrid.api!.getVisibleRows()].reverse()),
);
addButton('Delete focused row', () =>
  apply(
    warGrid
      .api!.getVisibleRows()
      .filter((row) => String(row.id) !== focused.rowId),
  ),
);
`;

export default {
  featureId: 'GRID-A11-F22',
  title: 'Focus restoration after re-render and data updates',
  description:
    'Keeps keyboard focus on the same logical cell, identified by row key and column id, after re-renders caused by data updates, sorting, column reordering or live streaming changes. When the target disappears, a documented fallback picks the nearest sensible cell. Losing focus to the document body is a common accessibility failure, and this feature prevents it.',
  expectedBehavior:
    'After shuffling, focus follows the same record; after deleting it, focus moves to its neighbour.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'restoreFocusPosition',
      description: 'Same row and column after an update, or the nearest row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let focused = { rowId: '1', rowIndex: 0, col: 1 };
    const { grid, demo } = mountPageDemo(target, {
      view: {
        onActiveCellChange: (cell) => {
          if (cell?.rowId)
            focused = {
              rowId: cell.rowId,
              rowIndex: cell.rowIndex,
              col: cell.colIndex,
            };
        },
      },
    });
    const where = demo.output(
      'Restored focus',
      'Focus a cell, then press a button',
    );
    const apply = (rows: readonly (typeof pageRows)[number][]) => {
      grid.setRows(rows);
      demo.refresh();
      const next = restoreFocusPosition(
        focused,
        rows.map((row) => String(row.id)),
      );
      if (!next) return;
      demo.view.scrollToRow(next.row);
      demo.refresh();
      findGridCell(demo.view.gridElement, next)?.focus();
      where.textContent = `row ${next.row + 1} (id ${rows[next.row]?.id})`;
    };
    demo.button('Reverse rows', () =>
      apply([...grid.getVisibleRows()].reverse()),
    );
    demo.button('Delete focused row', () =>
      apply(
        grid.getVisibleRows().filter((row) => String(row.id) !== focused.rowId),
      ),
    );
  },
} satisfies Example;

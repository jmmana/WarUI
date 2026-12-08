import { findGridCell, restoreFocusPosition } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "let focused = { rowId: '1', rowIndex: 0, col: 1 };\nconst { grid, demo } = mountPageDemo(target, {\n  view: {\n    onActiveCellChange: (cell) => {\n      if (cell?.rowId) focused = { rowId: cell.rowId, rowIndex: cell.rowIndex, col: cell.colIndex };\n    },\n  },\n});\nconst where = demo.output('Restored focus', 'Focus a cell, then press a button');\nconst apply = (rows: readonly (typeof pageRows)[number][]) => {\n  grid.setRows(rows);\n  demo.refresh();\n  const next = restoreFocusPosition(focused, rows.map((row) => String(row.id)));\n  if (!next) return;\n  demo.view.scrollToRow(next.row);\n  demo.refresh();\n  findGridCell(demo.view.gridElement, next)?.focus();\n  where.textContent = `row ${next.row + 1} (id ${rows[next.row]?.id})`;\n};\ndemo.button('Reverse rows', () => apply([...grid.getVisibleRows()].reverse()));\ndemo.button('Delete focused row', () => apply(grid.getVisibleRows().filter((row) => String(row.id) !== focused.rowId)));";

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
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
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

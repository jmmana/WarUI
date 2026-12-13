import { mountGridDemo } from './_demo/index.js';
import {
  gridNormalizeWidgetData,
  GridNotebookWidget,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridNormalizeWidgetData, GridNotebookWidget } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rec = gridNormalizeWidgetData({ format: 'records', data: [{ id: 1, price: 9.5 }, { id: 2, price: 12 }] }, 'id');\n    const col = gridNormalizeWidgetData({ format: 'columns', data: { id: [1, 2], price: [9.5, 12] } }, 'id');\n    const w = new GridNotebookWidget({ format: 'rows', columns: ['id', 'price'], data: [[1, 9.5], [2, 12]] });\n    w.update_rows([{ id: 2, price: 15 }]);\n    const afterUpdate = JSON.stringify(w.rows);\n    w.close();\n    const pairs: [string, string][] = [\n      ['records == columns', String(JSON.stringify(rec) === JSON.stringify(col))],\n      ['After update_rows', afterUpdate],\n      ['Full replacements', String(w.replacements)],\n      ['After close', 'channel open ' + w.channelOpen + ', rendered ' + w.rendered],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Python notebook widget\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F32',
  title: 'Python notebook widget',
  description:
    'Three input formats produce the same rows; updates are keyed deltas.',
  expectedBehavior:
    'Equal rows across formats; one delta updates one row; close releases the widget.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridNormalizeWidgetData',
      description:
        'Normalizes the three accepted input formats to keyed records.',
    },
    {
      kind: 'Function',
      name: 'GridNotebookWidget',
      description:
        'Widget model: keyed delta updates, close releases the channel and the rendered instance.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rec = gridNormalizeWidgetData(
      {
        format: 'records',
        data: [
          { id: 1, price: 9.5 },
          { id: 2, price: 12 },
        ],
      },
      'id',
    );
    const col = gridNormalizeWidgetData(
      { format: 'columns', data: { id: [1, 2], price: [9.5, 12] } },
      'id',
    );
    const w = new GridNotebookWidget({
      format: 'rows',
      columns: ['id', 'price'],
      data: [
        [1, 9.5],
        [2, 12],
      ],
    });
    w.update_rows([{ id: 2, price: 15 }]);
    const afterUpdate = JSON.stringify(w.rows);
    w.close();
    const pairs: [string, string][] = [
      [
        'records == columns',
        String(JSON.stringify(rec) === JSON.stringify(col)),
      ],
      ['After update_rows', afterUpdate],
      ['Full replacements', String(w.replacements)],
      [
        'After close',
        'channel open ' + w.channelOpen + ', rendered ' + w.rendered,
      ],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Python notebook widget',
    });
    void demo;
  },
} satisfies Example;

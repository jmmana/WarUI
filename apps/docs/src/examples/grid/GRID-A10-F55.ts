import { mountGridDemo } from './_demo/index.js';
import {
  applyGridFilterWithExceptions,
  isGridFilterException,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, applyGridFilterWithExceptions, isGridFilterException } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const out = applyGridFilterWithExceptions([1, 2, 3, 4], (n) => n > 2, { keepSelectedVisible: true, isSelected: (n) => n === 1 });\n    const pairs: [string, string][] = [\n      ['Visible rows', out.map((o) => o.row).join(', ')],\n      ['Exceptions', out.filter((o) => o.exception).map((o) => o.row).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Keep selected or pinned rows visible\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F55',
  title: 'Keep selected or pinned rows visible',
  description:
    'Selected or pinned rows stay visible even when the filter excludes them.',
  expectedBehavior: 'Exceptions are flagged so they can be styled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'applyGridFilterWithExceptions',
      description:
        'Keeps selected or pinned rows visible even when filters exclude them.',
    },
    {
      kind: 'Function',
      name: 'isGridFilterException',
      description: 'isGridFilterException',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const out = applyGridFilterWithExceptions([1, 2, 3, 4], (n) => n > 2, {
      keepSelectedVisible: true,
      isSelected: (n) => n === 1,
    });
    const pairs: [string, string][] = [
      ['Visible rows', out.map((o) => o.row).join(', ')],
      [
        'Exceptions',
        out
          .filter((o) => o.exception)
          .map((o) => o.row)
          .join(', '),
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
      label: 'Keep selected or pinned rows visible',
    });
    void demo;
  },
} satisfies Example;

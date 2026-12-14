import { mountGridDemo } from './_demo/index.js';
import {
  gridNormalizeScrollLeft,
  gridDenormalizeScrollLeft,
  gridArrowToLogical,
  gridVisibleColumns,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridNormalizeScrollLeft, gridDenormalizeScrollLeft, gridArrowToLogical, gridVisibleColumns } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const widths = [120, 120, 120, 120, 120, 120];\n    const logical = gridNormalizeScrollLeft(-240, 600, 'rtl', 'negative');\n    const cols = gridVisibleColumns(widths, logical, 240);\n    const pairs: [string, string][] = [\n      ['Raw scrollLeft (RTL negative model)', '-240'],\n      ['Logical offset', String(logical)],\n      ['Visible columns', cols.first + ' to ' + cols.last],\n      ['ArrowRight in RTL moves', gridArrowToLogical('ArrowRight', 'rtl')],\n      ['ArrowRight in LTR moves', gridArrowToLogical('ArrowRight', 'ltr')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"RTL layout with virtualization\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F25',
  title: 'RTL layout with virtualization',
  description:
    'Scroll offsets are normalized so logical offset 0 is always the start edge.',
  expectedBehavior:
    'The same logical offset renders the same columns in LTR and RTL.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridNormalizeScrollLeft',
      description:
        'Converts raw scrollLeft to a normalized logical offset (0 at the start edge) for any engine model.',
    },
    {
      kind: 'Function',
      name: 'gridDenormalizeScrollLeft',
      description:
        'Inverse of the above for writing scrollLeft from a logical offset.',
    },
    {
      kind: 'Function',
      name: 'gridArrowToLogical',
      description:
        'ArrowRight is visually right; in RTL that is logically backward.',
    },
    {
      kind: 'Function',
      name: 'gridVisibleColumns',
      description:
        'Visible logical column range for a logical offset, identical in either direction.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const widths = [120, 120, 120, 120, 120, 120];
    const logical = gridNormalizeScrollLeft(-240, 600, 'rtl', 'negative');
    const cols = gridVisibleColumns(widths, logical, 240);
    const pairs: [string, string][] = [
      ['Raw scrollLeft (RTL negative model)', '-240'],
      ['Logical offset', String(logical)],
      ['Visible columns', cols.first + ' to ' + cols.last],
      ['ArrowRight in RTL moves', gridArrowToLogical('ArrowRight', 'rtl')],
      ['ArrowRight in LTR moves', gridArrowToLogical('ArrowRight', 'ltr')],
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
      label: 'RTL layout with virtualization',
    });
    void demo;
  },
} satisfies Example;

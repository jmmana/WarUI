import { mountGridDemo } from './_demo/index.js';
import {
  gridPartNames,
  gridCellParts,
  gridRowParts,
  gridExportParts,
  gridPartsStability,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPartNames, gridCellParts, gridRowParts, gridExportParts, gridPartsStability } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Parts', gridPartNames.join(', ')],\n      ['Plain cell', gridCellParts({})],\n      ['Focused pinned cell', gridCellParts({ focused: true, pinned: 'left' })],\n      ['Selected row', gridRowParts(true)],\n      ['exportparts (first 3)', gridExportParts('inner').split(', ').slice(0, 3).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Styling the custom element with CSS parts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F09',
  title: 'Styling the custom element with CSS parts',
  description:
    'The grid exposes stable part names, state parts toggle with state and wrappers forward parts with exportparts.',
  expectedBehavior: 'Part attributes change with focus, selection and pinning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPartNames',
      description: 'gridPartNames',
    },
    {
      kind: 'Function',
      name: 'gridCellParts',
      description:
        'Part attribute value for a cell given its state; state parts toggle with state.',
    },
    {
      kind: 'Function',
      name: 'gridRowParts',
      description: 'gridRowParts',
    },
    {
      kind: 'Function',
      name: 'gridExportParts',
      description:
        'exportparts attribute that forwards every grid part through a wrapper element.',
    },
    {
      kind: 'Function',
      name: 'gridPartsStability',
      description: 'gridPartsStability',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Parts', gridPartNames.join(', ')],
      ['Plain cell', gridCellParts({})],
      ['Focused pinned cell', gridCellParts({ focused: true, pinned: 'left' })],
      ['Selected row', gridRowParts(true)],
      [
        'exportparts (first 3)',
        gridExportParts('inner').split(', ').slice(0, 3).join(', '),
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
      label: 'Styling the custom element with CSS parts',
    });
    void demo;
  },
} satisfies Example;

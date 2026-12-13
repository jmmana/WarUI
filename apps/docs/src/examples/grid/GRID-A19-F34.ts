import { mountGridDemo } from './_demo/index.js';
import {
  layoutSpaced,
  visibleSpacedRange,
  outlineBox,
  scrollTopForRow,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, layoutSpaced, visibleSpacedRange, outlineBox, scrollTopForRow } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = Array.from({ length: 5 }, (_, i) => ({ i }));\nconst layout = layoutSpaced(rows, 30, (_row, index) => ({ top: index === 0 ? 0 : 8, bottom: 4 }));\nconst pairs: [string, string][] = [\n  ['Row offsets', layout.offsets.join(', ')],\n  ['Scroll height', layout.scrollHeight + ' px'],\n  ['Scroll to row 3', scrollTopForRow(layout, 3) + ' px'],\n  ['Outline of row 1', JSON.stringify(outlineBox(layout, 1))],\n  ['Rendered at scrollTop 80, 60 px viewport', JSON.stringify(visibleSpacedRange(layout, 80, 60))],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Spacing between rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F34',
  title: 'Spacing between rows',
  description:
    'A callback adds top and bottom spacing per row for card-like rows; scroll height and virtualization account for it.',
  expectedBehavior:
    'Spacing is applied per row, scroll height and scroll-to-row include it, and outlines wrap the row, not the gap.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'layoutSpaced',
      description: 'Layout of rows with getRowSpacing.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 5 }, (_, i) => ({ i }));
    const layout = layoutSpaced(rows, 30, (_row, index) => ({
      top: index === 0 ? 0 : 8,
      bottom: 4,
    }));
    const pairs: [string, string][] = [
      ['Row offsets', layout.offsets.join(', ')],
      ['Scroll height', layout.scrollHeight + ' px'],
      ['Scroll to row 3', scrollTopForRow(layout, 3) + ' px'],
      ['Outline of row 1', JSON.stringify(outlineBox(layout, 1))],
      [
        'Rendered at scrollTop 80, 60 px viewport',
        JSON.stringify(visibleSpacedRange(layout, 80, 60)),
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
      label: 'Spacing between rows',
    });
    void demo;
  },
} satisfies Example;

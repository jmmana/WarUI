import { mountGridDemo } from './_demo/index.js';
import { gridWrapLines, gridClampCell } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridWrapLines, gridClampCell } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = 'Resilient offline-first grids keep working when the network drops and sync later';\n    const wide = gridClampCell(t, 60, 2, 20);\n    const narrow = gridClampCell(t, 24, 2, 20);\n    const pairs: [string, string][] = [\n      ['Wide: lines / height', wide.lines.length + ' / ' + wide.height + 'px'],\n      ['Narrow: lines / height', narrow.lines.length + ' / ' + narrow.height + 'px'],\n      ['Narrow text', narrow.lines.join(' | ')],\n      ['Clamped', String(narrow.clamped)],\n      ['Copy value length', String(narrow.copyValue.length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Line clamp for wrapped cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F33',
  title: 'Line clamp for wrapped cells',
  description:
    'Long text is clamped to a maximum line count with an overflow indicator.',
  expectedBehavior:
    'Narrowing the column clamps more; copy returns the full text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridWrapLines',
      description: 'Greedy word wrap into lines of at most `width` characters.',
    },
    {
      kind: 'Function',
      name: 'gridClampCell',
      description:
        'Clamp wrapped text to maxCellLines with an indicator; copy always yields the whole value.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t =
      'Resilient offline-first grids keep working when the network drops and sync later';
    const wide = gridClampCell(t, 60, 2, 20);
    const narrow = gridClampCell(t, 24, 2, 20);
    const pairs: [string, string][] = [
      ['Wide: lines / height', wide.lines.length + ' / ' + wide.height + 'px'],
      [
        'Narrow: lines / height',
        narrow.lines.length + ' / ' + narrow.height + 'px',
      ],
      ['Narrow text', narrow.lines.join(' | ')],
      ['Clamped', String(narrow.clamped)],
      ['Copy value length', String(narrow.copyValue.length)],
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
      label: 'Line clamp for wrapped cells',
    });
    void demo;
  },
} satisfies Example;

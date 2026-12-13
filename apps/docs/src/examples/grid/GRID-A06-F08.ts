import { mountGridDemo } from './_demo/index.js';
import {
  GridWrapMeasure,
  gridWrappedHeaderHeight,
  gridClampLines,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridWrapMeasure, gridWrappedHeaderHeight, gridClampLines } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = Array.from({ length: 1000 }, (_, i) => 'r' + i);\n    const w = new GridWrapMeasure(() => 48);\n    w.onColumnResized(rows, rows.slice(0, 12));\n    const lazy = w.onRowRendered('r500');\n    const clamp = gridClampLines('A very long description that wraps many times over', 16, 2);\n    const pairs: [string, string][] = [\n      ['Measured at resize', '12'],\n      ['Stale remaining', String(w.staleCount)],\n      ['Lazy r500', String(lazy)],\n      ['Clamped', clamp.text],\n      ['Title', clamp.title ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Wrapped text with lazy re-measure\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F08',
  title: 'Wrapped text with lazy re-measure',
  description:
    'Resizing a wrapped column re-measures visible rows and defers the rest.',
  expectedBehavior: 'Only rendered rows are measured at resize time.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridWrapMeasure',
      description:
        'Tracks which rows need re-measuring after a wrapped column is resized.',
    },
    {
      kind: 'Function',
      name: 'gridWrappedHeaderHeight',
      description:
        'Header height grows independently: max of wrapped header line counts.',
    },
    {
      kind: 'Function',
      name: 'gridClampLines',
      description:
        'Clamp text to a number of lines, returning the display text and a full-text title.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 1000 }, (_, i) => 'r' + i);
    const w = new GridWrapMeasure(() => 48);
    w.onColumnResized(rows, rows.slice(0, 12));
    const lazy = w.onRowRendered('r500');
    const clamp = gridClampLines(
      'A very long description that wraps many times over',
      16,
      2,
    );
    const pairs: [string, string][] = [
      ['Measured at resize', '12'],
      ['Stale remaining', String(w.staleCount)],
      ['Lazy r500', String(lazy)],
      ['Clamped', clamp.text],
      ['Title', clamp.title ?? ''],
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
      label: 'Wrapped text with lazy re-measure',
    });
    void demo;
  },
} satisfies Example;

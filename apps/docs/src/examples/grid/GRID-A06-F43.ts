import { mountGridDemo } from './_demo/index.js';
import {
  gridEstimateTextHeight,
  GridTextEstimator,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridEstimateTextHeight, GridTextEstimator } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const e = new GridTextEstimator({ avgCharPx: 8, lineHeight: 20, padding: 8, fontSignature: 'system' });\n    const text = 'The quick brown fox jumps over the lazy dog and keeps running far away';\n    const before = e.estimate('r1', text, 240);\n    e.onFontLoaded('inter', 9.5);\n    const after = e.estimate('r1', text, 240);\n    const custom = e.estimate('r2', text, 240, true);\n    const pairs: [string, string][] = [\n      ['Font: system', String(before) + 'px'],\n      ['Font: inter (wider)', String(after) + 'px'],\n      ['Custom renderer', custom === undefined ? 'measure in DOM' : String(custom)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"DOM-free wrapped text estimates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F43',
  title: 'DOM-free wrapped text estimates',
  description:
    'Row heights are estimated from text length, width and font metrics.',
  expectedBehavior:
    'A new font signature re-estimates; custom renderers return no estimate.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridEstimateTextHeight',
      description: 'DOM-free wrapped text height estimate.',
    },
    {
      kind: 'Function',
      name: 'GridTextEstimator',
      description:
        'Estimate cache that drops entries made with another font signature and skips non-text renderers.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = new GridTextEstimator({
      avgCharPx: 8,
      lineHeight: 20,
      padding: 8,
      fontSignature: 'system',
    });
    const text =
      'The quick brown fox jumps over the lazy dog and keeps running far away';
    const before = e.estimate('r1', text, 240);
    e.onFontLoaded('inter', 9.5);
    const after = e.estimate('r1', text, 240);
    const custom = e.estimate('r2', text, 240, true);
    const pairs: [string, string][] = [
      ['Font: system', String(before) + 'px'],
      ['Font: inter (wider)', String(after) + 'px'],
      [
        'Custom renderer',
        custom === undefined ? 'measure in DOM' : String(custom),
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
      label: 'DOM-free wrapped text estimates',
    });
    void demo;
  },
} satisfies Example;

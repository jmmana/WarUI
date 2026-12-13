import { mountGridDemo } from './_demo/index.js';
import { GridWaterMarks } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridWaterMarks } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst w = new GridWaterMarks();\n[10, 4, 7].forEach((v) => w.observe('sensor', v));\nconst hi = w.highWater('sensor');\nconst lo = w.lowWater('sensor');\nconst saved = JSON.stringify(w.toJSON());\nw.resetWaterMarks();\n    const pairs: [string, string][] = [\n      ['Observed', '10, 4, 7'],\n      ['High / low water', String(hi) + ' / ' + String(lo)],\n      ['Persisted state', saved],\n      ['After reset', String(w.highWater('sensor'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"High and low water mark aggregates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F43',
  title: 'High and low water mark aggregates',
  description:
    'High and low water marks never move back until reset and can persist with grid state.',
  expectedBehavior:
    'Marks stay at the extremes after values fall back, and reset clears them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridWaterMarks',
      description: 'GridWaterMarks',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const w = new GridWaterMarks();
    [10, 4, 7].forEach((v) => w.observe('sensor', v));
    const hi = w.highWater('sensor');
    const lo = w.lowWater('sensor');
    const saved = JSON.stringify(w.toJSON());
    w.resetWaterMarks();
    const pairs: [string, string][] = [
      ['Observed', '10, 4, 7'],
      ['High / low water', String(hi) + ' / ' + String(lo)],
      ['Persisted state', saved],
      ['After reset', String(w.highWater('sensor'))],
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
      label: 'High and low water mark aggregates',
    });
    void demo;
  },
} satisfies Example;

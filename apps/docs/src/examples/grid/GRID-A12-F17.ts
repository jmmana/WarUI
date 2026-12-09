import { mountGridDemo } from './_demo/index.js';
import { fillSeries, cellsToClear } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  '1',
  '2, 4',
  'Item 1',
  'A-009',
  'Nov',
  'Mon',
  'Alpha, Beta',
];

const snippet =
  "import { defineWarGrid, fillSeries, cellsToClear } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { mode: \"series\", reverse: false };\nconst inputs: string[] = ['1','2, 4','Item 1','A-009','Nov','Mon','Alpha, Beta'];\nconst compute = (v: string): string => fillSeries(v.split(',').map((x) => (/^\\s*-?\\d+(\\.\\d+)?\\s*$/.test(x) ? Number(x) : x.trim())), 4, s.mode as 'copy', s.reverse as boolean).join(', ');\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Drag-to-fill modes and reverse clear\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Seed\", width: 260 },\n  { id: 'result', field: 'result', header: \"Filled values\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F17',
  title: 'Drag-to-fill modes and reverse clear',
  description:
    'Dragging the fill handle can copy or continue a series (numbers, text with numbers, months, weekdays), also backwards, and dragging back clears.',
  expectedBehavior:
    'Series mode continues the pattern; copy mode repeats the seed. Reverse runs the series backwards.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'fillSeries',
      description: 'Values to fill from a seed.',
    },
    {
      kind: 'Function',
      name: 'cellsToClear',
      description: 'Cells emptied when the drag shrinks.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {
      mode: 'series',
      reverse: false,
    };
    const compute = (v: string): string =>
      fillSeries(
        v
          .split(',')
          .map((x) => (/^\s*-?\d+(\.\d+)?\s*$/.test(x) ? Number(x) : x.trim())),
        4,
        s.mode as 'copy',
        s.reverse as boolean,
      ).join(', ');
    const pairs = (): [string, string][] =>
      inputs.map((v): [string, string] => [v, compute(v)]);
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Seed', width: 260 },
        { id: 'result', field: 'result', header: 'Filled values', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Drag-to-fill modes and reverse clear',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Mode',
      [
        ['series', 'series'],
        ['copy', 'copy'],
      ],
      (value) => {
        s.mode = value;
        update();
      },
      'series',
    );
    demo.toggle('Reverse (fill upward)', false, (checked) => {
      s.reverse = checked;
      update();
    });
  },
} satisfies Example;

import { mountGridDemo } from './_demo/index.js';
import { mapNavigationKey, moveColumn } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'Tab',
];

const snippet =
  "import { defineWarGrid, mapNavigationKey, moveColumn } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { dir: \"rtl\" };\nconst inputs: string[] = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Tab'];\nconst compute = (v: string): string => String(mapNavigationKey(v, s.dir as 'ltr') ?? 'not handled');\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"RTL keyboard navigation and interaction mirroring\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Key\", width: 260 },\n  { id: 'result', field: 'result', header: \"Logical move\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F16',
  title: 'RTL keyboard navigation and interaction mirroring',
  description:
    'In right-to-left grids the horizontal arrow keys mirror, while vertical keys and Home/End keep their meaning.',
  expectedBehavior:
    'ArrowRight moves to the previous column in RTL; the table shows the move for each key.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mapNavigationKey',
      description: 'Key to logical move for a direction.',
    },
    {
      kind: 'Function',
      name: 'moveColumn',
      description: 'Clamped next column index.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { dir: 'rtl' };
    const compute = (v: string): string =>
      String(mapNavigationKey(v, s.dir as 'ltr') ?? 'not handled');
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
        { id: 'input', field: 'input', header: 'Key', width: 260 },
        { id: 'result', field: 'result', header: 'Logical move', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'RTL keyboard navigation and interaction mirroring',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Direction',
      [
        ['ltr', 'ltr'],
        ['rtl', 'rtl'],
      ],
      (value) => {
        s.dir = value;
        update();
      },
      'rtl',
    );
  },
} satisfies Example;

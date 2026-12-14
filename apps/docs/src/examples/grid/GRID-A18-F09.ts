import { mountGridDemo } from './_demo/index.js';
import { showValuesAs, showValuesSuffix } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['120', '80', 'null', '200', '50'];

const snippet =
  "import { defineWarGrid, showValuesAs, showValuesSuffix } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { mode: \"percent-of-total\" };\nconst inputs: string[] = ['120','80','null','200','50'];\nconst compute = (v: string): string => (() => { const vals = inputs.map((x) => (x === 'null' ? null : Number(x))); const out = showValuesAs(vals, s.mode as 'value')[inputs.indexOf(v)]; return out === null || out === undefined ? '' : String(out) + showValuesSuffix(s.mode as 'value'); })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Show Values As (Percentages and Differences)\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Value\", width: 260 },\n  { id: 'result', field: 'result', header: \"Displayed\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F09',
  title: 'Show Values As (Percentages and Differences)',
  description:
    'A numeric column can be shown as a share of the total, a share of the maximum, a difference from the previous row, a running total or a rank.',
  expectedBehavior:
    'Switching the mode recomputes the column from the same data; zero divisors show blank instead of infinity.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'showValuesAs',
      description: 'Transform a column for display.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { mode: 'percent-of-total' };
    const compute = (v: string): string =>
      (() => {
        const vals = inputs.map((x) => (x === 'null' ? null : Number(x)));
        const out = showValuesAs(vals, s.mode as 'value')[inputs.indexOf(v)];
        return out === null || out === undefined
          ? ''
          : String(out) + showValuesSuffix(s.mode as 'value');
      })();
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
        { id: 'input', field: 'input', header: 'Value', width: 260 },
        { id: 'result', field: 'result', header: 'Displayed', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Show Values As (Percentages and Differences)',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Show values as',
      [
        ['value', 'value'],
        ['percent-of-total', 'percent-of-total'],
        ['percent-of-max', 'percent-of-max'],
        ['difference-from-previous', 'difference-from-previous'],
        [
          'percent-difference-from-previous',
          'percent-difference-from-previous',
        ],
        ['running-total', 'running-total'],
        ['rank', 'rank'],
      ],
      (value) => {
        s.mode = value;
        update();
      },
      'percent-of-total',
    );
  },
} satisfies Example;

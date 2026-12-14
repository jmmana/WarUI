import { mountGridDemo } from './_demo/index.js';
import { planMergeValues } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, planMergeValues } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst grid = [['Ada', 'London'], ['', '36']];\nconst get = (r: number, c: number) => grid[r]![c];\nconst range = { top: 0, left: 0, bottom: 1, right: 1 };\nconst out = (p: ReturnType<typeof planMergeValues>) => (p.ok ? 'value \"' + String(p.value) + '\", clears ' + p.clears.length : 'refused: ' + p.reason);\nreturn [\n  ['Keep top-left', out(planMergeValues(range, get, 'keep-top-left'))],\n  ['Join', out(planMergeValues(range, get, 'join', ' / '))],\n  ['Refuse if non-empty', out(planMergeValues(range, get, 'refuse-if-non-empty'))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"User-driven merge of selected cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F47',
  title: 'User-driven merge of selected cells',
  description:
    'Merging a range applies a value policy to the values it would hide: keep the top-left, join them, or refuse while other cells are non-empty.',
  expectedBehavior:
    'Each policy gives the described result and reports which cells it clears.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'planMergeValues',
      description: 'Value outcome of merging a range.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const grid = [
        ['Ada', 'London'],
        ['', '36'],
      ];
      const get = (r: number, c: number) => grid[r]![c];
      const range = { top: 0, left: 0, bottom: 1, right: 1 };
      const out = (p: ReturnType<typeof planMergeValues>) =>
        p.ok
          ? 'value "' + String(p.value) + '", clears ' + p.clears.length
          : 'refused: ' + p.reason;
      return [
        ['Keep top-left', out(planMergeValues(range, get, 'keep-top-left'))],
        ['Join', out(planMergeValues(range, get, 'join', ' / '))],
        [
          'Refuse if non-empty',
          out(planMergeValues(range, get, 'refuse-if-non-empty')),
        ],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'User-driven merge of selected cells',
    });
    void demo;
  },
} satisfies Example;

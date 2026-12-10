import { mountGridDemo } from './_demo/index.js';
import { heatLevel, heatmapCss, applyHeat } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['0', '12', '35', '50', '77', '100', ''];

const snippet =
  "import { defineWarGrid, heatLevel, heatmapCss, applyHeat } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { steps: \"5\", reverse: false };\nconst inputs: string[] = ['0','12','35','50','77','100',''];\nconst compute = (v: string): string => (() => { const l = heatLevel(v === '' ? null : Number(v), { min: 0, max: 100, steps: Number(s.steps), reverse: s.reverse as boolean }); return l === undefined ? 'no shading' : 'level ' + String(l + 1) + ' ' + '\u2588'.repeat(l + 1); })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Heatmap Color Scale Formatting\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Value (0-100)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Heat level\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F16',
  title: 'Heatmap Color Scale Formatting',
  description:
    'Cells are shaded in steps from the theme primary token, with a non-colour cue for forced-colors and screen readers.',
  expectedBehavior:
    'Higher values get stronger levels; reverse flips the scale; blank cells stay unshaded.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'heatLevel',
      description: 'Step for a value.',
    },
    {
      kind: 'Function',
      name: 'heatmapCss',
      description: 'Token-based CSS rules.',
    },
    {
      kind: 'Function',
      name: 'applyHeat',
      description: 'Tag a cell element.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { steps: '5', reverse: false };
    const compute = (v: string): string =>
      (() => {
        const l = heatLevel(v === '' ? null : Number(v), {
          min: 0,
          max: 100,
          steps: Number(s.steps),
          reverse: s.reverse as boolean,
        });
        return l === undefined
          ? 'no shading'
          : 'level ' + String(l + 1) + ' ' + '█'.repeat(l + 1);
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
        { id: 'input', field: 'input', header: 'Value (0-100)', width: 260 },
        { id: 'result', field: 'result', header: 'Heat level', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Heatmap Color Scale Formatting',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Steps',
      [
        ['3', '3'],
        ['5', '5'],
        ['9', '9'],
      ],
      (value) => {
        s.steps = value;
        update();
      },
      '5',
    );
    demo.toggle('Reverse', false, (checked) => {
      s.reverse = checked;
      update();
    });
  },
} satisfies Example;

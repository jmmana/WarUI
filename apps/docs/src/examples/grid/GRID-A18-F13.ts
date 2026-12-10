import { mountGridDemo } from './_demo/index.js';
import { sparklinePath, sparklineSummary } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['1,3,2,5,4,8', '5,5,5', '2,null,4,6', '7', '8,6,4,1'];

const snippet =
  "import { defineWarGrid, sparklinePath, sparklineSummary } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { area: false };\nconst inputs: string[] = ['1,3,2,5,4,8','5,5,5','2,null,4,6','7','8,6,4,1'];\nconst compute = (v: string): string => (() => { const vals = v.split(',').map((x) => (x === 'null' ? null : Number(x))); return sparklinePath(vals, { type: s.area ? 'area' : 'line' }) + '  |  ' + sparklineSummary(vals); })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sparklines in Cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Series\", width: 260 },\n  { id: 'result', field: 'result', header: \"Path | summary\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F13',
  title: 'Sparklines in Cells',
  description:
    'A series becomes a small SVG path inside the cell, with gaps for missing values and a text summary for screen readers.',
  expectedBehavior:
    'Each row shows its path data and the summary; gaps break the line.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'sparklinePath',
      description: 'SVG path data for a series.',
    },
    {
      kind: 'Function',
      name: 'sparklineSummary',
      description: 'Accessible text.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { area: false };
    const compute = (v: string): string =>
      (() => {
        const vals = v.split(',').map((x) => (x === 'null' ? null : Number(x)));
        return (
          sparklinePath(vals, { type: s.area ? 'area' : 'line' }) +
          '  |  ' +
          sparklineSummary(vals)
        );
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
        { id: 'input', field: 'input', header: 'Series', width: 260 },
        { id: 'result', field: 'result', header: 'Path | summary', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Sparklines in Cells',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Area', false, (checked) => {
      s.area = checked;
      update();
    });
  },
} satisfies Example;

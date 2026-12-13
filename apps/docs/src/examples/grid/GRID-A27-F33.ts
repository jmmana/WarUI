import { mountGridDemo } from './_demo/index.js';
import { validateChartCommand, chartSuggestionAction } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, validateChartCommand, chartSuggestionAction } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cols = ['region', 'revenue'];\n    const good = validateChartCommand({ op: 'chart', type: 'bar', x: 'region', y: 'revenue' }, cols);\n    const bad = validateChartCommand({ op: 'chart', type: 'bar', x: 'region', y: 'cost' }, cols);\n    const pairs: [string, string][] = [\n      ['Valid suggestion', good.length ? good.join(', ') : 'ok'],\n      ['Invalid suggestion', bad.join(', ')],\n      ['Action before accept', chartSuggestionAction(good.length === 0, false, false)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI-suggested chart visualizations\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F33',
  title: 'AI-suggested chart visualizations',
  description:
    'Suggested charts are commands validated against the schema and applied only after acceptance.',
  expectedBehavior:
    'Invalid suggestions are dropped and valid ones wait for acceptance.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateChartCommand',
      description:
        'Validates a suggested chart command against the known columns.',
    },
    {
      kind: 'Function',
      name: 'chartSuggestionAction',
      description:
        'Validates a suggested chart command against the known columns. / export function validateChartCommand(c: Partial<WarGridChartCommand>, columns: readonly string[]): string[] {   const errors: string[] = [];   if (c.op !== 'chart') errors.push('op must be chart');   if (!c.type || !['bar', 'line', 'pie'].includes(c.type)) errors.push('unknown chart type');   if (!c.x || !columns.includes(c.x)) errors.push('unknown x column');   if (!c.y || !columns.includes(c.y)) errors.push('unknown y column');   return errors; }  / Decides whether a valid suggestion is applied now or waits for acceptance.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cols = ['region', 'revenue'];
    const good = validateChartCommand({ op: 'chart', type: 'bar', x: 'region', y: 'revenue' }, cols);
    const bad = validateChartCommand({ op: 'chart', type: 'bar', x: 'region', y: 'cost' }, cols);
    const pairs: [string, string][] = [
      ['Valid suggestion', good.length ? good.join(', ') : 'ok'],
      ['Invalid suggestion', bad.join(', ')],
      ['Action before accept', chartSuggestionAction(good.length === 0, false, false)],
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
      label: 'AI-suggested chart visualizations',
    });
    void demo;
  },
} satisfies Example;

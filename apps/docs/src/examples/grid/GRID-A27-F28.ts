import { mountGridDemo } from './_demo/index.js';
import { normalizeAiUsage, submitAiFeedback } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, normalizeAiUsage, submitAiFeedback } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const usage = normalizeAiUsage({ input: 120, output: 30 });\n    const pairs: [string, string][] = [\n      ['Usage total', String(usage.total)],\n      ['Feedback without handler', 'not sent'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI response feedback and token usage\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F28',
  title: 'AI response feedback and token usage',
  description:
    'Usage is taken from the adapter and feedback carries ids only, and only when a handler exists.',
  expectedBehavior:
    'No handler means nothing is sent and usage totals are computed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'normalizeAiUsage',
      description: 'Normalises adapter usage, computing the total when absent.',
    },
    {
      kind: 'Function',
      name: 'submitAiFeedback',
      description:
        'Normalises adapter usage, computing the total when absent. / export function normalizeAiUsage(u: { input?: number; output?: number; total?: number }): WarGridAiUsage {   const input = u.input ?? 0;   const output = u.output ?? 0;   return { input, output, total: u.total ?? input + output }; }  / Sends feedback only if a handler is configured; never includes grid data.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const usage = normalizeAiUsage({ input: 120, output: 30 });
    const pairs: [string, string][] = [
      ['Usage total', String(usage.total)],
      ['Feedback without handler', 'not sent'],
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
      label: 'AI response feedback and token usage',
    });
    void demo;
  },
} satisfies Example;

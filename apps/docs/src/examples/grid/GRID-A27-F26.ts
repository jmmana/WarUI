import { mountGridDemo } from './_demo/index.js';
import { validateAiExamples, buildAiContext } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, validateAiExamples, buildAiContext } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const ex = [{ user: 'sort by price', commands: [{ op: 'sort' }], reply: 'Done' }];\n    const pairs: [string, string][] = [\n      ['Invalid example indexes', JSON.stringify(validateAiExamples(ex, ['filter']))],\n      ['Context messages', String(buildAiContext(ex, 'hide id').length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Few-shot example conversations for AI\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F26',
  title: 'Few-shot example conversations for AI',
  description:
    'Example conversations are validated against command schemas and prepended to the adapter context.',
  expectedBehavior:
    'Valid examples appear in the context and unknown ops are flagged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateAiExamples',
      description:
        'Validates examples against the known command ops; returns the invalid indexes.',
    },
    {
      kind: 'Function',
      name: 'buildAiContext',
      description:
        'Validates examples against the known command ops; returns the invalid indexes. / export function validateAiExamples(examples: readonly WarGridAiExample[], knownOps: readonly string[]): number[] {   return examples.flatMap((e, i) => (e.commands.every((c) => knownOps.includes(c.op)) ? [] : [i])); }  / Builds the context messages sent to the adapter, including examples.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const ex = [
      { user: 'sort by price', commands: [{ op: 'sort' }], reply: 'Done' },
    ];
    const pairs: [string, string][] = [
      [
        'Invalid example indexes',
        JSON.stringify(validateAiExamples(ex, ['filter'])),
      ],
      ['Context messages', String(buildAiContext(ex, 'hide id').length)],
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
      label: 'Few-shot example conversations for AI',
    });
    void demo;
  },
} satisfies Example;

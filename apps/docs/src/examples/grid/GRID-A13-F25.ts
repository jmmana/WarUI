import { mountGridDemo } from './_demo/index.js';
import { formulaTemplateKey, recalcInChunks } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, formulaTemplateKey, recalcInChunks } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const templates = new Set(Array.from({ length: 10_000 }, (_, i) => formulaTemplateKey(`=A${i + 1}*2`, i + 1, 2)));\n    let sum = 0;\n    const r = await recalcInChunks(Array.from({ length: 10_000 }, (_, i) => i), (i) => (sum += i), { chunkSize: 2500, yieldFn: () => Promise.resolve() });\n    const pairs: [string, string][] = [\n      ['Distinct templates for 10,000 formulas', String(templates.size)],\n      ['Recalculated', String(r.done)],\n      ['Cancelled', String(r.cancelled)],\n      ['Checksum', String(sum)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Large-scale recalculation performance and worker offload\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F25',
  title: 'Large-scale recalculation performance and worker offload',
  description:
    'Equal relative formulas share a template, recalculation runs in chunks with progress and cancellation.',
  expectedBehavior:
    'Ten thousand formulas share one template and recalculate in chunks.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'formulaTemplateKey',
      description:
        'Normalizes a formula to a relative template so equal templates share one cached AST.',
    },
    {
      kind: 'Function',
      name: 'recalcInChunks',
      description:
        'Recalculates in chunks, yielding between them, with cancellation and progress.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const templates = new Set(
      Array.from({ length: 10_000 }, (_, i) =>
        formulaTemplateKey(`=A${i + 1}*2`, i + 1, 2),
      ),
    );
    let sum = 0;
    const r = await recalcInChunks(
      Array.from({ length: 10_000 }, (_, i) => i),
      (i) => (sum += i),
      { chunkSize: 2500, yieldFn: () => Promise.resolve() },
    );
    const pairs: [string, string][] = [
      ['Distinct templates for 10,000 formulas', String(templates.size)],
      ['Recalculated', String(r.done)],
      ['Cancelled', String(r.cancelled)],
      ['Checksum', String(sum)],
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
      label: 'Large-scale recalculation performance and worker offload',
    });
    void demo;
  },
} satisfies Example;

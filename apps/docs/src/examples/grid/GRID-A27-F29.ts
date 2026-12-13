import { mountGridDemo } from './_demo/index.js';
import { buildAiColumnBatches, generateAiColumn } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, buildAiColumnBatches, generateAiColumn } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [1, 2, 3].map((n) => ({ id: String(n), name: `Item ${n}`, secret: 'x' }));\n    const batches = buildAiColumnBatches(rows, { prompt: 'Summarise', fields: ['name'], batchSize: 2 });\n    const pairs: [string, string][] = [\n      ['Batches', String(batches.length)],\n      ['First row sent', JSON.stringify(batches[0]?.rows[0])],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI-generated column values\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F29',
  title: 'AI-generated column values',
  description:
    'Only configured fields are sent, in batches, and generation can be cancelled.',
  expectedBehavior:
    'Batches hold id plus configured fields only and the secret field never leaves.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildAiColumnBatches',
      description:
        'Builds batched payloads containing only the configured fields of the requested rows.',
    },
    {
      kind: 'Function',
      name: 'generateAiColumn',
      description:
        'Builds batched payloads containing only the configured fields of the requested rows. / export function buildAiColumnBatches(   rows: readonly Record<string, unknown>[],   config: WarGridAiColumnConfig,   idField = 'id', ): { prompt: string; rows: Record<string, unknown>[] }[] {   const size = Math.max(1, config.batchSize ?? 20);   const slim = rows.map((r) => Object.fromEntries([[idField, r[idField]], ...config.fields.map((f) => [f, r[f]])]));   const out: { prompt: string; rows: Record<string, unknown>[] }[] = [];   for (let i = 0; i < slim.length; i += size) out.push({ prompt: config.prompt, rows: slim.slice(i, i + size) });   return out; }  / Generates column values batch by batch; stops when the signal aborts.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [1, 2, 3].map((n) => ({ id: String(n), name: `Item ${n}`, secret: 'x' }));
    const batches = buildAiColumnBatches(rows, { prompt: 'Summarise', fields: ['name'], batchSize: 2 });
    const pairs: [string, string][] = [
      ['Batches', String(batches.length)],
      ['First row sent', JSON.stringify(batches[0]?.rows[0])],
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
      label: 'AI-generated column values',
    });
    void demo;
  },
} satisfies Example;

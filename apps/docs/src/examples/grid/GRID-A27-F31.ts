import { mountGridDemo } from './_demo/index.js';
import { runNlQuery, schemaOnlyPayload } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, runNlQuery, schemaOnlyPayload } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { id: 'a', price: 5, name: 'Pen' },\n      { id: 'b', price: 50, name: 'Lamp' },\n    ];\n    const pairs: [string, string][] = [\n      ['Matched (price > 10)', runNlQuery(rows, { field: 'price', op: 'gt', value: 10 }).join(', ')],\n      ['Schema sent', JSON.stringify(schemaOnlyPayload(rows))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI natural-language highlight and selection\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F31',
  title: 'AI natural-language highlight and selection',
  description:
    'A generated query is inspectable, runs in the browser against rows and only the schema is sent.',
  expectedBehavior:
    'Rows over 10 are matched and the payload holds field names and types only.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runNlQuery',
      description:
        'Runs an editable generated query locally and returns the matching row ids.',
    },
    {
      kind: 'Function',
      name: 'schemaOnlyPayload',
      description:
        'Runs an editable generated query locally and returns the matching row ids. / export function runNlQuery(rows: readonly Record<string, unknown>[], query: WarGridNlQuery, idField = 'id'): string[] {   const hit = (v: unknown) => {     if (query.op === 'contains') return `${v as string}`.toLowerCase().includes(`${query.value}`.toLowerCase());     if (query.op === 'eq') return `${v as string}` === `${query.value}`;     const n = Number(v);     return query.op === 'gt' ? n > Number(query.value) : n < Number(query.value);   };   return rows.filter((r) => hit(r[query.field])).map((r) => `${r[idField] as string}`); }  / Schema-only payload for local mode: names and types, no values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { id: 'a', price: 5, name: 'Pen' },
      { id: 'b', price: 50, name: 'Lamp' },
    ];
    const pairs: [string, string][] = [
      ['Matched (price > 10)', runNlQuery(rows, { field: 'price', op: 'gt', value: 10 }).join(', ')],
      ['Schema sent', JSON.stringify(schemaOnlyPayload(rows))],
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
      label: 'AI natural-language highlight and selection',
    });
    void demo;
  },
} satisfies Example;

import { mountGridDemo } from './_demo/index.js';
import { isReadOnlySql, columnTypesFromResult, aiQueryGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, isReadOnlySql, columnTypesFromResult, aiQueryGrid } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const meta = columnTypesFromResult([{ id: 1, name: 'Ada' }], { name: 'varchar' });\n    const pairs: [string, string][] = [\n      ['select * from users', String(isReadOnlySql('select * from users'))],\n      ['drop table users', String(isReadOnlySql('drop table users'))],\n      ['Column types', JSON.stringify(meta)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI-generated grid from a database question\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F39',
  title: 'AI-generated grid from a database question',
  description:
    'The generated SQL is shown, must be read-only and column types come from result metadata.',
  expectedBehavior:
    'Writes are refused and a select produces typed columns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'isReadOnlySql',
      description:
        'Whether SQL is a single read-only statement.',
    },
    {
      kind: 'Function',
      name: 'columnTypesFromResult',
      description:
        'Whether SQL is a single read-only statement. / export function isReadOnlySql(sql: string): boolean {   const s = sql.trim().replace(/;+\\s$/, '');   if (s.includes(';')) return false;   if (!/^(select|with)\\b/i.test(s)) return false;   return !/\\b(insert|update|delete|drop|alter|create|truncate|grant|merge|attach|pragma)\\b/i.test(s); }  / Infers column types from result metadata or the first row.',
    },
    {
      kind: 'Function',
      name: 'aiQueryGrid',
      description:
        'Whether SQL is a single read-only statement. / export function isReadOnlySql(sql: string): boolean {   const s = sql.trim().replace(/;+\\s$/, '');   if (s.includes(';')) return false;   if (!/^(select|with)\\b/i.test(s)) return false;   return !/\\b(insert|update|delete|drop|alter|create|truncate|grant|merge|attach|pragma)\\b/i.test(s); }  / Infers column types from result metadata or the first row. / export function columnTypesFromResult(   rows: readonly Record<string, unknown>[],   meta?: Record<string, string>, ): Record<string, string> {   const out: Record<string, string> = { ...meta };   for (const [k, v] of Object.entries(rows[0] ?? {})) out[k] ??= v instanceof Date ? 'date' : typeof v;   return out; }  / Runs the (possibly edited) SQL through the adapter only when read-only.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const meta = columnTypesFromResult([{ id: 1, name: 'Ada' }], { name: 'varchar' });
    const pairs: [string, string][] = [
      ['select * from users', String(isReadOnlySql('select * from users'))],
      ['drop table users', String(isReadOnlySql('drop table users'))],
      ['Column types', JSON.stringify(meta)],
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
      label: 'AI-generated grid from a database question',
    });
    void demo;
  },
} satisfies Example;

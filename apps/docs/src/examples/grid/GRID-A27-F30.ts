import { mountGridDemo } from './_demo/index.js';
import { buildRecordInsight, insightFieldsUsed } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildRecordInsight, insightFieldsUsed } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const req = buildRecordInsight({ id: '1', name: 'Ada', salary: 10 }, 'Who is this?', { fields: ['name'] });\n    const pairs: [string, string][] = [\n      ['Sent record', JSON.stringify(req.record)],\n      ['Fields used', insightFieldsUsed(req, ['name', 'salary']).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI insights for a single record\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F30',
  title: 'AI insights for a single record',
  description:
    'A question about one record sends only allowed fields and related rows, and answers list used fields.',
  expectedBehavior: 'Disallowed fields such as salary are never sent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildRecordInsight',
      description:
        'Builds the request for a single record using only allowed fields and related rows.',
    },
    {
      kind: 'Function',
      name: 'insightFieldsUsed',
      description:
        'Builds the request for a single record using only allowed fields and related rows. / export function buildRecordInsight(   record: Record<string, unknown>,   question: string,   options: { fields: readonly string[]; related?: readonly Record<string, unknown>[] }, ): WarGridRecordInsightRequest {   const pick = (r: Record<string, unknown>) => Object.fromEntries(options.fields.filter((f) => f in r).map((f) => [f, r[f]]));   return { record: pick(record), related: (options.related ?? []).map(pick), question }; }  / Lists the fields an answer used, restricted to the ones that were sent.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const req = buildRecordInsight(
      { id: '1', name: 'Ada', salary: 10 },
      'Who is this?',
      { fields: ['name'] },
    );
    const pairs: [string, string][] = [
      ['Sent record', JSON.stringify(req.record)],
      ['Fields used', insightFieldsUsed(req, ['name', 'salary']).join(', ')],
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
      label: 'AI insights for a single record',
    });
    void demo;
  },
} satisfies Example;

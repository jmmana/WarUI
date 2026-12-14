import { mountGridDemo } from './_demo/index.js';
import {
  summarizeDataQuality,
  filterQualityIssues,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, summarizeDataQuality, filterQualityIssues } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { id: 'a', email: 'x@y.z', age: 30 },\n      { id: 'a', email: '', age: -1 },\n    ];\n    const summary = summarizeDataQuality(rows, [\n      { field: 'id', unique: true },\n      { field: 'email', required: true },\n      { field: 'age', validate: (v: unknown) => typeof v === 'number' && v >= 0 },\n    ]);\n    const bad = filterQualityIssues(summary, 'missing');\n    const pairs: [string, string][] = [\n      ['Issues found', String(summary.issues.length)],\n      ['Rows to review', bad.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Data quality summary and issue filter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F22',
  title: 'Data quality summary and issue filter',
  description:
    'A summary counts missing, duplicate and invalid values per rule and an issue filter lists the rows that need attention.',
  expectedBehavior:
    'The summary reports counts and a clean-row score and the filter returns only rows with the chosen issue kind.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'summarizeDataQuality',
      description:
        'Checks rows against required, unique and validate rules and returns issues, counts and a score.',
    },
    {
      kind: 'Function',
      name: 'filterQualityIssues',
      description:
        'Returns the row indexes that carry an issue, optionally of one kind.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { id: 'a', email: 'x@y.z', age: 30 },
      { id: 'a', email: '', age: -1 },
    ];
    const summary = summarizeDataQuality(rows, [
      { field: 'id', unique: true },
      { field: 'email', required: true },
      {
        field: 'age',
        validate: (v: unknown) => typeof v === 'number' && v >= 0,
      },
    ]);
    const bad = filterQualityIssues(summary, 'missing');
    const pairs: [string, string][] = [
      ['Issues found', String(summary.issues.length)],
      ['Rows to review', bad.join(', ')],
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
      label: 'Data quality summary and issue filter',
    });
    void demo;
  },
} satisfies Example;

import { mountGridDemo } from './_demo/index.js';
import { formatGridRelativeTime } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, formatGridRelativeTime } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const ref = Date.UTC(2026, 0, 15, 12);\n    const pairs: [string, string][] = [\n      ['3 hours earlier', formatGridRelativeTime(ref - 3 * 3600000, ref)],\n      ['2 days later', formatGridRelativeTime(ref + 2 * 86400000, ref)],\n      ['Yesterday', formatGridRelativeTime(ref - 86400000, ref)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Relative date-time formatter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F57',
  title: 'Relative date-time formatter',
  description: 'Dates format relative to a reference time.',
  expectedBehavior: 'Past and future offsets read naturally.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'formatGridRelativeTime',
      description:
        'Formats a date relative to a reference time using Intl.RelativeTimeFormat.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const ref = Date.UTC(2026, 0, 15, 12);
    const pairs: [string, string][] = [
      ['3 hours earlier', formatGridRelativeTime(ref - 3 * 3600000, ref)],
      ['2 days later', formatGridRelativeTime(ref + 2 * 86400000, ref)],
      ['Yesterday', formatGridRelativeTime(ref - 86400000, ref)],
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
      label: 'Relative date-time formatter',
    });
    void demo;
  },
} satisfies Example;

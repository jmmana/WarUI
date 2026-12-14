import { mountGridDemo } from './_demo/index.js';
import { resolveGridRelativeRange } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridRelativeRange } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const ref = new Date(Date.UTC(2026, 0, 15, 9));\n    const fmt = (p: Parameters<typeof resolveGridRelativeRange>[0]) => {\n      const r = resolveGridRelativeRange(p, ref);\n      return `${r.start.toISOString().slice(0, 10)} to ${r.end.toISOString().slice(0, 10)}`;\n    };\n    const pairs: [string, string][] = [\n      ['Today', fmt('today')],\n      ['This week', fmt('thisWeek')],\n      ['Last 7 days', fmt('last7Days')],\n      ['This month', fmt('thisMonth')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Relative calendar filters\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F32',
  title: 'Relative calendar filters',
  description:
    'Presets such as this week resolve to a date range from a reference date.',
  expectedBehavior: 'Ranges are half open and weeks start on Monday.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridRelativeRange',
      description:
        'Resolves a relative date preset into a [start, end) range in UTC from a reference date; weeks start on Monday.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const ref = new Date(Date.UTC(2026, 0, 15, 9));
    const fmt = (p: Parameters<typeof resolveGridRelativeRange>[0]) => {
      const r = resolveGridRelativeRange(p, ref);
      return `${r.start.toISOString().slice(0, 10)} to ${r.end.toISOString().slice(0, 10)}`;
    };
    const pairs: [string, string][] = [
      ['Today', fmt('today')],
      ['This week', fmt('thisWeek')],
      ['Last 7 days', fmt('last7Days')],
      ['This month', fmt('thisMonth')],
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
      label: 'Relative calendar filters',
    });
    void demo;
  },
} satisfies Example;

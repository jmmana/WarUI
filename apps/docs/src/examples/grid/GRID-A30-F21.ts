import { mountGridDemo } from './_demo/index.js';
import { nextGridVersion, exploreGridChangelog } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, nextGridVersion, exploreGridChangelog } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const log = [\n      { version: '1.0.0', type: 'feature' as const, summary: 'Sorting' },\n      { version: '1.1.0', type: 'fix' as const, summary: 'Filter bug' },\n      { version: '2.0.0', type: 'breaking' as const, summary: 'Renamed rowData' },\n    ];\n    const pairs: [string, string][] = [\n      ['Fixes', exploreGridChangelog(log, { type: 'fix' }).map((e) => e.summary).join(', ')],\n      ['Since 1.1.0', exploreGridChangelog(log, { from: '1.1.0' }).map((e) => e.version).join(', ')],\n      ['Next after fix', nextGridVersion('1.1.0', [{ type: 'fix' }])],\n      ['Next after breaking', nextGridVersion('1.1.0', [{ type: 'breaking' }])],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Changelog explorer\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F21',
  title: 'Changelog explorer',
  description:
    'Entries filter by type and range and drive the next semantic version.',
  expectedBehavior: 'A breaking change forces a major bump.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'nextGridVersion',
      description: 'Suggests the next semantic version from the change types.',
    },
    {
      kind: 'Function',
      name: 'exploreGridChangelog',
      description: 'Filters a changelog by type and version range.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const log = [
      { version: '1.0.0', type: 'feature' as const, summary: 'Sorting' },
      { version: '1.1.0', type: 'fix' as const, summary: 'Filter bug' },
      {
        version: '2.0.0',
        type: 'breaking' as const,
        summary: 'Renamed rowData',
      },
    ];
    const pairs: [string, string][] = [
      [
        'Fixes',
        exploreGridChangelog(log, { type: 'fix' })
          .map((e) => e.summary)
          .join(', '),
      ],
      [
        'Since 1.1.0',
        exploreGridChangelog(log, { from: '1.1.0' })
          .map((e) => e.version)
          .join(', '),
      ],
      ['Next after fix', nextGridVersion('1.1.0', [{ type: 'fix' }])],
      ['Next after breaking', nextGridVersion('1.1.0', [{ type: 'breaking' }])],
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
      label: 'Changelog explorer',
    });
    void demo;
  },
} satisfies Example;

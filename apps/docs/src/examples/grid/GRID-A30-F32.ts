import { mountGridDemo } from './_demo/index.js';
import { buildGridLlmsTxt } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildGridLlmsTxt } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = buildGridLlmsTxt('WarGrid', [{ path: 'sorting', title: 'Sorting', summary: 'Sort rows', markdown: 'Click a header.' }], '1.0');\n    const pairs: [string, string][] = [\n      ['Index', r.index.split('\\n').slice(-1)[0] ?? ''],\n      ['Paths', r.markdownPaths.join(', ')],\n      ['Full text lines', String(r.full.split('\\n').length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"llms.txt generation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F32',
  title: 'llms.txt generation',
  description:
    'An index, a full text and per-page Markdown paths are generated from the pages.',
  expectedBehavior:
    'The index links each page and the full text embeds its Markdown.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildGridLlmsTxt',
      description:
        'Builds llms.txt (index) and llms-full.txt (all pages) plus per-page markdown paths.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = buildGridLlmsTxt(
      'WarGrid',
      [
        {
          path: 'sorting',
          title: 'Sorting',
          summary: 'Sort rows',
          markdown: 'Click a header.',
        },
      ],
      '1.0',
    );
    const pairs: [string, string][] = [
      ['Index', r.index.split('\n').slice(-1)[0] ?? ''],
      ['Paths', r.markdownPaths.join(', ')],
      ['Full text lines', String(r.full.split('\n').length)],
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
      label: 'llms.txt generation',
    });
    void demo;
  },
} satisfies Example;

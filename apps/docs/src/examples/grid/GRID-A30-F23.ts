import { mountGridDemo } from './_demo/index.js';
import { createGridDocsVersions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDocsVersions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const d = createGridDocsVersions([{ version: '1.0.0', examples: ['sorting'] }, { version: '1.2.0', examples: ['sorting', 'pivot'] }]);\n    const pairs: [string, string][] = [\n      ['Versions', d.list.join(', ')],\n      ['sorting @1.1.0', JSON.stringify(d.resolveExample('sorting', '1.1.0'))],\n      ['pivot @1.0.0', String(d.resolveExample('pivot', '1.0.0'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Versioned docs switcher\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F23',
  title: 'Versioned docs switcher',
  description:
    'Examples resolve per version and pin to an older version when new.',
  expectedBehavior: 'An example introduced later is unavailable in older docs.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDocsVersions',
      description:
        'Docs version manifest with example pinning: an example missing in a version falls back to the closest older one.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const d = createGridDocsVersions([
      { version: '1.0.0', examples: ['sorting'] },
      { version: '1.2.0', examples: ['sorting', 'pivot'] },
    ]);
    const pairs: [string, string][] = [
      ['Versions', d.list.join(', ')],
      ['sorting @1.1.0', JSON.stringify(d.resolveExample('sorting', '1.1.0'))],
      ['pivot @1.0.0', String(d.resolveExample('pivot', '1.0.0'))],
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
      label: 'Versioned docs switcher',
    });
    void demo;
  },
} satisfies Example;

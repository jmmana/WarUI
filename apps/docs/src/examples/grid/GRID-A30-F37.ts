import { mountGridDemo } from './_demo/index.js';
import { buildGridCustomElementsManifest } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildGridCustomElementsManifest } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const m = buildGridCustomElementsManifest([{ tagName: 'war-grid', attributes: [{ name: 'label', type: 'string' }], events: ['grid-ready'] }]);\n    const pairs: [string, string][] = [\n      ['Schema', m.schemaVersion],\n      ['Tags', m.modules.map((x) => x.declarations[0]?.tagName ?? '').join(', ')],\n      ['Attributes', m.modules[0]?.declarations[0]?.attributes.map((a) => a.name).join(', ') ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom Elements Manifest\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F37',
  title: 'Custom Elements Manifest',
  description:
    'The manifest lists tags, attributes and events for IDE completion.',
  expectedBehavior: 'Each element is a module with a class declaration.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildGridCustomElementsManifest',
      description:
        'Builds a Custom Elements Manifest document for IDE tooling.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const m = buildGridCustomElementsManifest([
      {
        tagName: 'war-grid',
        attributes: [{ name: 'label', type: 'string' }],
        events: ['grid-ready'],
      },
    ]);
    const pairs: [string, string][] = [
      ['Schema', m.schemaVersion],
      [
        'Tags',
        m.modules.map((x) => x.declarations[0]?.tagName ?? '').join(', '),
      ],
      [
        'Attributes',
        m.modules[0]?.declarations[0]?.attributes
          .map((a) => a.name)
          .join(', ') ?? '',
      ],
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
      label: 'Custom Elements Manifest',
    });
    void demo;
  },
} satisfies Example;

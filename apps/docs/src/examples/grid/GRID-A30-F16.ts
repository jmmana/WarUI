import { mountGridDemo } from './_demo/index.js';
import { createGridBrowserMatrix } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridBrowserMatrix } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const m = createGridBrowserMatrix([{ browser: 'chrome', minVersion: 110 }], [{ browser: 'safari', maxVersion: 16, feature: 'sticky header', workaround: 'use transform' }]);\n    const pairs: [string, string][] = [\n      ['Chrome 120', String(m.supports('chrome', 120))],\n      ['Chrome 100', String(m.supports('chrome', 100))],\n      ['Safari 15 issue', m.knownIssues('safari', 15).map((i) => `${i.feature}: ${i.workaround}`).join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cross-browser matrix\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F16',
  title: 'Cross-browser matrix',
  description: 'Supported versions and known issues per browser.',
  expectedBehavior: 'Old versions are flagged and issues carry workarounds.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridBrowserMatrix',
      description: 'Browser support matrix with a registry of known issues.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const m = createGridBrowserMatrix(
      [{ browser: 'chrome', minVersion: 110 }],
      [
        {
          browser: 'safari',
          maxVersion: 16,
          feature: 'sticky header',
          workaround: 'use transform',
        },
      ],
    );
    const pairs: [string, string][] = [
      ['Chrome 120', String(m.supports('chrome', 120))],
      ['Chrome 100', String(m.supports('chrome', 100))],
      [
        'Safari 15 issue',
        m
          .knownIssues('safari', 15)
          .map((i) => `${i.feature}: ${i.workaround}`)
          .join('; '),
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
      label: 'Cross-browser matrix',
    });
    void demo;
  },
} satisfies Example;

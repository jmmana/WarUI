import { mountGridDemo } from './_demo/index.js';
import { auditGridPackageExports } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, auditGridPackageExports } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Complete', String(auditGridPackageExports({ exports: { '.': { import: 'a', require: 'b', types: 'c' }, './styles/core.css': 'd' }, engines: { node: '>=20' } }).length)],\n      ['Incomplete', auditGridPackageExports({ exports: { '.': { import: 'a' } } }).join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Installation and packaging guide\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-116-F01',
  title: 'Installation and packaging guide',
  description:
    'A package.json is audited for import, require, types, styles and engines.',
  expectedBehavior: 'A complete package passes and gaps are listed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'auditGridPackageExports',
      description:
        'Validates a package.json against the installation guide: import, require, types and style entry points.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      [
        'Complete',
        String(
          auditGridPackageExports({
            exports: {
              '.': { import: 'a', require: 'b', types: 'c' },
              './styles/core.css': 'd',
            },
            engines: { node: '>=20' },
          }).length,
        ),
      ],
      [
        'Incomplete',
        auditGridPackageExports({ exports: { '.': { import: 'a' } } }).join(
          '; ',
        ),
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
      label: 'Installation and packaging guide',
    });
    void demo;
  },
} satisfies Example;

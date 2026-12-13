import { mountGridDemo } from './_demo/index.js';
import { validateGridFiles } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, validateGridFiles } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const png = { name: 'photo.png', type: 'image/png', size: 100 };\n    const pdf = { name: 'doc.pdf', type: 'application/pdf', size: 5000 };\n    const r = validateGridFiles([png, pdf], { accept: ['image/*'], multiple: true, maxSizeBytes: 1000 });\n    const pairs: [string, string][] = [\n      ['Accepted', r.accepted.join(', ')],\n      ['Errors', r.errors.join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"File chooser cell editor\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-201-F01',
  title: 'File chooser cell editor',
  description:
    'Chosen files are checked against accepted types, count and size.',
  expectedBehavior:
    'Disallowed types and oversized files are rejected with reasons.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateGridFiles',
      description:
        'Validates chosen files against the editor options (extension or MIME wildcard, count and size).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const png = { name: 'photo.png', type: 'image/png', size: 100 };
    const pdf = { name: 'doc.pdf', type: 'application/pdf', size: 5000 };
    const r = validateGridFiles([png, pdf], {
      accept: ['image/*'],
      multiple: true,
      maxSizeBytes: 1000,
    });
    const pairs: [string, string][] = [
      ['Accepted', r.accepted.join(', ')],
      ['Errors', r.errors.join('; ')],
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
      label: 'File chooser cell editor',
    });
    void demo;
  },
} satisfies Example;

import { mountGridDemo } from './_demo/index.js';
import { createGridLookup } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridLookup } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let batches = 0;\n    const lookup = createGridLookup((keys) => {\n      batches++;\n      return Promise.resolve(Object.fromEntries(keys.filter((k) => k !== '99').map((k) => [k, `Customer ${k}`])));\n    });\n    await lookup.resolve(['1', '2', '1', '99']);\n    await lookup.resolve(['1', '2']);\n    const pairs: [string, string][] = [\n      ['Key 1', lookup.labelFor('1') ?? ''],\n      ['Unknown key 99', lookup.labelFor('99') ?? ''],\n      ['Requests made', String(batches)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Foreign-key lookup column\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F56',
  title: 'Foreign-key lookup column',
  description: 'Keys resolve to labels in one batch and are cached.',
  expectedBehavior:
    'Repeated keys make one request and unknown keys show a fallback.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridLookup',
      description:
        'Foreign-key lookup column: resolves keys to labels with a cache and batches misses.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    let batches = 0;
    const lookup = createGridLookup((keys) => {
      batches++;
      return Promise.resolve(
        Object.fromEntries(
          keys.filter((k) => k !== '99').map((k) => [k, `Customer ${k}`]),
        ),
      );
    });
    await lookup.resolve(['1', '2', '1', '99']);
    await lookup.resolve(['1', '2']);
    const pairs: [string, string][] = [
      ['Key 1', lookup.labelFor('1') ?? ''],
      ['Unknown key 99', lookup.labelFor('99') ?? ''],
      ['Requests made', String(batches)],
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
      label: 'Foreign-key lookup column',
    });
    void demo;
  },
} satisfies Example;

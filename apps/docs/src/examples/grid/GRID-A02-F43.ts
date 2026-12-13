import { mountGridDemo } from './_demo/index.js';
import { createAlpineGrid, GridAlpineRegistry } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createAlpineGrid, GridAlpineRegistry } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const reg = new GridAlpineRegistry();\n    reg.data('grid', () => createAlpineGrid());\n    const a = reg.instantiate('grid')!;\n    const b = reg.instantiate('grid')!;\n    a.updateOptions({ query: 'ada' }); a.updateOptions({ query: 'ada' });\n    b.updateOptions({ query: 'linus' });\n    b.destroy();\n    const pairs: [string, string][] = [\n      ['Component A query / updates', a.query + ' / ' + a.updates],\n      ['Component B query', b.query],\n      ['Listeners A / B', a.listeners + ' / ' + b.listeners],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Alpine.js adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F43',
  title: 'Alpine.js adapter',
  description: 'Each Alpine component owns an independent grid and query.',
  expectedBehavior:
    'Two components, separate queries; destroy removes listeners.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createAlpineGrid',
      description:
        'Alpine-style factory: each component owns its grid and query; destroy removes every listener.',
    },
    {
      kind: 'Function',
      name: 'GridAlpineRegistry',
      description: 'Alpine.data registry.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const reg = new GridAlpineRegistry();
    reg.data('grid', () => createAlpineGrid());
    const a = reg.instantiate('grid')!;
    const b = reg.instantiate('grid')!;
    a.updateOptions({ query: 'ada' });
    a.updateOptions({ query: 'ada' });
    b.updateOptions({ query: 'linus' });
    b.destroy();
    const pairs: [string, string][] = [
      ['Component A query / updates', a.query + ' / ' + a.updates],
      ['Component B query', b.query],
      ['Listeners A / B', a.listeners + ' / ' + b.listeners],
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
      label: 'Alpine.js adapter',
    });
    void demo;
  },
} satisfies Example;

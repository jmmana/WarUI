import { mountGridDemo } from './_demo/index.js';
import {
  gridBlazorSupportedVersions,
  GridBlazorComponent,
  gridAddWarGrid,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBlazorSupportedVersions, GridBlazorComponent, gridAddWarGrid } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst modes = ['Server', 'WebAssembly', 'Auto'] as const;\nconst results = [];\nfor (const m of modes) {\n  const c = new GridBlazorComponent(m);\n  c.addJsObjectReference('grid-module');\n  c.addDotNetObjectReference('callbacks');\n  await c.disposeAsync(m !== 'Server');\n  results.push([m, 'live refs ' + c.liveReferences + (c.errors.length ? ', ' + c.errors[0] : '')]);\n}\n    const pairs: [string, string][] = [\n      ...results,\n      ['Supported .NET', gridBlazorSupportedVersions.join(', ')],\n      ['AddWarGrid()', [...gridAddWarGrid(new Set())].join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Blazor Component for Server and WebAssembly\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F14',
  title: 'Blazor Component for Server and WebAssembly',
  description:
    'One component supports Server, WebAssembly and Auto modes and DisposeAsync releases every interop reference.',
  expectedBehavior:
    'Disposing after a circuit disconnect releases all references without throwing.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBlazorSupportedVersions',
      description: 'gridBlazorSupportedVersions',
    },
    {
      kind: 'Function',
      name: 'GridBlazorComponent',
      description:
        'Tracks interop references so DisposeAsync releases every one of them.',
    },
    {
      kind: 'Function',
      name: 'gridAddWarGrid',
      description:
        'AddWarGrid() service registration result for any render mode.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const modes = ['Server', 'WebAssembly', 'Auto'] as const;
    const results = [];
    for (const m of modes) {
      const c = new GridBlazorComponent(m);
      c.addJsObjectReference('grid-module');
      c.addDotNetObjectReference('callbacks');
      await c.disposeAsync(m !== 'Server');
      results.push([
        m,
        'live refs ' +
          c.liveReferences +
          (c.errors.length ? ', ' + c.errors[0] : ''),
      ]);
    }
    const pairs: [string, string][] = [
      ...results,
      ['Supported .NET', gridBlazorSupportedVersions.join(', ')],
      ['AddWarGrid()', [...gridAddWarGrid(new Set())].join(', ')],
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
      label: 'Blazor Component for Server and WebAssembly',
    });
    void demo;
  },
} satisfies Example;

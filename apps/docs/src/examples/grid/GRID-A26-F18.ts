import { mountGridDemo } from './_demo/index.js';
import { createRendererAdapter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRendererAdapter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const data = Array.from({ length: 30 }, (_, i) => `Row ${i + 1}`);\n    const adapter = createRendererAdapter(() => data);\n    adapter.setViewport(10, 3);\n    const pairs: [string, string][] = [\n      ['Viewport 10..13', adapter.getViewportRows().join(', ')],\n      ['Aria for cell (2,1)', JSON.stringify(adapter.ariaPropsFor(2, 1))],\n      ['Focus next at end', String(adapter.focusHelpers.next(29, 1))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Headless renderer adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F18',
  title: 'Headless renderer adapter',
  description:
    'A renderer adapter contract lets a custom renderer attach to a headless grid and receive viewport windows, ARIA props and focus helpers.',
  expectedBehavior:
    'Viewport requests are clamped to the row bounds and ARIA props carry 1-based row and column indices.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRendererAdapter',
      description:
        'Creates the adapter with getViewportRows, setViewport, focusHelpers and ariaPropsFor.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const data = Array.from({ length: 30 }, (_, i) => `Row ${i + 1}`);
    const adapter = createRendererAdapter(() => data);
    adapter.setViewport(10, 3);
    const pairs: [string, string][] = [
      ['Viewport 10..13', adapter.getViewportRows().join(', ')],
      ['Aria for cell (2,1)', JSON.stringify(adapter.ariaPropsFor(2, 1))],
      ['Focus next at end', String(adapter.focusHelpers.next(29, 1))],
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
      label: 'Headless renderer adapter',
    });
    void demo;
  },
} satisfies Example;

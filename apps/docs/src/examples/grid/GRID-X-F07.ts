import { mountGridDemo } from './_demo/index.js';
import { createGridOverlays } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridOverlays } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const o = createGridOverlays();\n    o.addOverlay({ id: 'n1', rowId: 'r1', field: 'price', content: 'Verify with supplier', mode: 'hover' });\n    o.addOverlay({ id: 'n2', rowId: 'r1', content: 'VIP customer', mode: 'always' });\n    const [a, b] = o.getOverlays('r1', 'price');\n    const pairs: [string, string][] = [\n      ['Notes on price', o.getOverlays('r1', 'price').map((x) => x.content).join('; ')],\n      ['Hover note, not hovered', String(a ? o.isVisible(a, false) : '')],\n      ['Row note always', String(b ? o.isVisible(b, false) : '')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cell and row notes overlay\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F07',
  title: 'Cell and row notes overlay',
  description:
    'Notes attach to a cell or row and show always, on hover or as a marker.',
  expectedBehavior: 'Hover notes only show when hovered.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridOverlays',
      description:
        'Notes overlays on cells or rows with display modes and click events.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const o = createGridOverlays();
    o.addOverlay({
      id: 'n1',
      rowId: 'r1',
      field: 'price',
      content: 'Verify with supplier',
      mode: 'hover',
    });
    o.addOverlay({
      id: 'n2',
      rowId: 'r1',
      content: 'VIP customer',
      mode: 'always',
    });
    const [a, b] = o.getOverlays('r1', 'price');
    const pairs: [string, string][] = [
      [
        'Notes on price',
        o
          .getOverlays('r1', 'price')
          .map((x) => x.content)
          .join('; '),
      ],
      ['Hover note, not hovered', String(a ? o.isVisible(a, false) : '')],
      ['Row note always', String(b ? o.isVisible(b, false) : '')],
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
      label: 'Cell and row notes overlay',
    });
    void demo;
  },
} satisfies Example;

import { mountGridDemo } from './_demo/index.js';
import {
  resolveGridDirection,
  getScrollStart,
  mirrorColumnOrder,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridDirection, getScrollStart, mirrorColumnOrder } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const arabic = resolveGridDirection('auto', { locale: 'ar-EG' });\n    const start = getScrollStart(-40, 'rtl', 500, 300);\n    const order = mirrorColumnOrder(['id', 'name'], arabic);\n    const pairs: [string, string][] = [\n      ['Locale ar-EG resolves to', arabic],\n      ['Scroll start for scrollLeft -40', String(start)],\n      ['Column order', order.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Full RTL layout mirroring\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F14',
  title: 'Full RTL layout mirroring',
  description:
    'The grid resolves its direction from the option, an ancestor dir attribute or the locale and reports scroll positions the same way in every browser.',
  expectedBehavior:
    'Auto direction follows the ancestor or locale and the scroll start is identical across rtl scroll models.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridDirection',
      description: 'Resolves ltr, rtl or auto to an effective direction.',
    },
    {
      kind: 'Function',
      name: 'getScrollStart',
      description:
        'Returns the logical scroll offset from the start edge for either direction.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const arabic = resolveGridDirection('auto', { locale: 'ar-EG' });
    const start = getScrollStart(-40, 'rtl', 500, 300);
    const order = mirrorColumnOrder(['id', 'name'], arabic);
    const pairs: [string, string][] = [
      ['Locale ar-EG resolves to', arabic],
      ['Scroll start for scrollLeft -40', String(start)],
      ['Column order', order.join(', ')],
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
      label: 'Full RTL layout mirroring',
    });
    void demo;
  },
} satisfies Example;

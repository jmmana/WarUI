import { mountGridDemo } from './_demo/index.js';
import { GridFormatCache } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridFormatCache } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const c = new GridFormatCache<number>('en-US', (v, l) => new Intl.NumberFormat(l, { style: 'currency', currency: 'USD' }).format(v));\n    const en = c.get('r1', 1234.5);\n    c.setLocale('de-DE');\n    const de = c.get('r1', 1234.5);\n    c.get('r2', 10);\n    c.invalidate('r1');\n    c.get('r1', 99);\n    c.get('r2', 10);\n    const pairs: [string, string][] = [\n      ['en-US', en],\n      ['de-DE', de],\n      ['Formatter calls', String(c.formats)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Frame-budgeted formatter cache\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F38',
  title: 'Frame-budgeted formatter cache',
  description:
    'Formats are warmed in small batches and invalidated per cell or per locale.',
  expectedBehavior:
    'Locale switch re-formats; editing one cell leaves others cached.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridFormatCache',
      description:
        'Formatter cache warmed in frame-budgeted batches; keyed by locale and cell revision.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = new GridFormatCache<number>('en-US', (v, l) =>
      new Intl.NumberFormat(l, { style: 'currency', currency: 'USD' }).format(
        v,
      ),
    );
    const en = c.get('r1', 1234.5);
    c.setLocale('de-DE');
    const de = c.get('r1', 1234.5);
    c.get('r2', 10);
    c.invalidate('r1');
    c.get('r1', 99);
    c.get('r2', 10);
    const pairs: [string, string][] = [
      ['en-US', en],
      ['de-DE', de],
      ['Formatter calls', String(c.formats)],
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
      label: 'Frame-budgeted formatter cache',
    });
    void demo;
  },
} satisfies Example;

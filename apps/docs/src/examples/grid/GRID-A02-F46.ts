import { mountGridDemo } from './_demo/index.js';
import { GridJavaView } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridJavaView } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const data = Array.from({ length: 25 }, (_, i) => ({ id: 'r' + i, qty: i }));\n    const view = new GridJavaView<{ id: string; qty: number }>({ fetch: (o, l) => ({ records: data.slice(o, o + l), total: data.length }), validate: (_r, _c, v) => (Number(v) < 0 ? 'qty must be positive' : undefined) }, 10);\n    const heard: string[] = [];\n    view.addEditListener((e) => { heard.push(e.key + '.' + e.column + '=' + String(e.value)); });\n    const last = view.page(2);\n    const ok = view.edit(data[1]!, 'qty', 5, 1);\n    const bad = view.edit(data[2]!, 'qty', -3, 2);\n    const pairs: [string, string][] = [\n      ['Page 3 records', last.map((r) => r.id).join(', ')],\n      ['Accepted edit shows', String(ok)],\n      ['Rejected edit shows', String(bad)],\n      ['Field error', view.errors['r2:qty'] ?? ''],\n      ['Listener calls', heard.join(' | ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Server-driven Java adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F46',
  title: 'Server-driven Java adapter',
  description:
    'A data provider supplies pages and validates edits before listeners fire.',
  expectedBehavior:
    'Page 3 holds the last 5 records; a negative edit is rejected with a field error.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridJavaView',
      description:
        'Server-driven view model mirroring a Java GridDataProvider; edits go to listeners only when valid.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const data = Array.from({ length: 25 }, (_, i) => ({
      id: 'r' + i,
      qty: i,
    }));
    const view = new GridJavaView<{ id: string; qty: number }>(
      {
        fetch: (o, l) => ({
          records: data.slice(o, o + l),
          total: data.length,
        }),
        validate: (_r, _c, v) =>
          Number(v) < 0 ? 'qty must be positive' : undefined,
      },
      10,
    );
    const heard: string[] = [];
    view.addEditListener((e) => {
      heard.push(e.key + '.' + e.column + '=' + String(e.value));
    });
    const last = view.page(2);
    const ok = view.edit(data[1]!, 'qty', 5, 1);
    const bad = view.edit(data[2]!, 'qty', -3, 2);
    const pairs: [string, string][] = [
      ['Page 3 records', last.map((r) => r.id).join(', ')],
      ['Accepted edit shows', String(ok)],
      ['Rejected edit shows', String(bad)],
      ['Field error', view.errors['r2:qty'] ?? ''],
      ['Listener calls', heard.join(' | ')],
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
      label: 'Server-driven Java adapter',
    });
    void demo;
  },
} satisfies Example;

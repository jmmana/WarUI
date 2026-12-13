import { mountGridDemo } from './_demo/index.js';
import { GridJqueryPlugin } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridJqueryPlugin } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const p = new GridJqueryPlugin<object>();\n    const a = {}; const b = {};\n    const ia = p.warGrid(a, { rows: ['x'] });\n    const ib = p.warGrid(b, { rows: ['x', 'y'] });\n    p.updateOptions(a, { rows: ['x', 'y', 'z'] });\n    const handlersBefore = ia.handlers.size;\n    p.destroy(a);\n    const fresh = p.warGrid(a, { rows: [] });\n    const pairs: [string, string][] = [\n      ['Element A rows', String(ia.rows.length)],\n      ['Element B rows', String(ib.rows.length)],\n      ['Events on A / B', ia.events.length + ' / ' + ib.events.length],\n      ['Handlers before destroy', String(handlersBefore)],\n      ['Re-initialised as new instance', String(fresh !== ia)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"jQuery integration\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F39',
  title: 'jQuery integration',
  description: 'Plugin instances are per element with namespaced handlers.',
  expectedBehavior:
    'Updating one element leaves the other alone; destroy allows re-init.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridJqueryPlugin',
      description:
        'jQuery-style plugin registry: per-element instances, namespaced handlers, clean re-init.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const p = new GridJqueryPlugin<object>();
    const a = {};
    const b = {};
    const ia = p.warGrid(a, { rows: ['x'] });
    const ib = p.warGrid(b, { rows: ['x', 'y'] });
    p.updateOptions(a, { rows: ['x', 'y', 'z'] });
    const handlersBefore = ia.handlers.size;
    p.destroy(a);
    const fresh = p.warGrid(a, { rows: [] });
    const pairs: [string, string][] = [
      ['Element A rows', String(ia.rows.length)],
      ['Element B rows', String(ib.rows.length)],
      ['Events on A / B', ia.events.length + ' / ' + ib.events.length],
      ['Handlers before destroy', String(handlersBefore)],
      ['Re-initialised as new instance', String(fresh !== ia)],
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
      label: 'jQuery integration',
    });
    void demo;
  },
} satisfies Example;

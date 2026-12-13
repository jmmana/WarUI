import { mountGridDemo } from './_demo/index.js';
import {
  GridScrollError,
  gridScrollTopForRow,
  gridResolveRow,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridScrollError, gridScrollTopForRow, gridResolveRow } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const o = { rowTop: 3000, rowHeight: 30, scrollTop: 0, viewportHeight: 300 };\n    let err = '';\n    try { gridResolveRow('missing', 100, () => undefined); } catch (e) { err = (e as GridScrollError).code; }\n    const pairs: [string, string][] = [\n      ['start', String(gridScrollTopForRow({ ...o, align: 'start' }))],\n      ['center', String(gridScrollTopForRow({ ...o, align: 'center' }))],\n      ['end', String(gridScrollTopForRow({ ...o, align: 'end' }))],\n      ['auto (visible row)', String(gridScrollTopForRow({ ...o, rowTop: 100 }))],\n      ['Unknown id error', err],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"scrollToRow with alignment\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F13',
  title: 'scrollToRow with alignment',
  description:
    'Computes the target scrollTop for start, center, end and auto alignment.',
  expectedBehavior:
    'Auto does not move a visible row; unknown ids throw a typed error.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridScrollError',
      description: 'GridScrollError',
    },
    {
      kind: 'Function',
      name: 'gridScrollTopForRow',
      description:
        'Target scrollTop for a row. pinnedTop/pinnedBottom are excluded from the body viewport.',
    },
    {
      kind: 'Function',
      name: 'gridResolveRow',
      description:
        'Resolves an index or id to an index or throws a typed error.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const o = {
      rowTop: 3000,
      rowHeight: 30,
      scrollTop: 0,
      viewportHeight: 300,
    };
    let err = '';
    try {
      gridResolveRow('missing', 100, () => undefined);
    } catch (e) {
      err = (e as GridScrollError).code;
    }
    const pairs: [string, string][] = [
      ['start', String(gridScrollTopForRow({ ...o, align: 'start' }))],
      ['center', String(gridScrollTopForRow({ ...o, align: 'center' }))],
      ['end', String(gridScrollTopForRow({ ...o, align: 'end' }))],
      [
        'auto (visible row)',
        String(gridScrollTopForRow({ ...o, rowTop: 100 })),
      ],
      ['Unknown id error', err],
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
      label: 'scrollToRow with alignment',
    });
    void demo;
  },
} satisfies Example;

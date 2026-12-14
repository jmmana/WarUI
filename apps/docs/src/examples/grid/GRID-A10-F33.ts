import { mountGridDemo } from './_demo/index.js';
import {
  parseGridSearchTerms,
  quickSearchGridRows,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, parseGridSearchTerms, quickSearchGridRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ name: 'Ada Lovelace', city: 'London', secret: 'zeta' }, { name: 'Alan Turing', city: 'Wilmslow', secret: 'alpha' }];\n    const pairs: [string, string][] = [\n      ['\"ada london\" (all)', String(quickSearchGridRows(rows, 'ada london').length)],\n      ['\"ada turing\" (any)', String(quickSearchGridRows(rows, 'ada turing', { mode: 'any' }).length)],\n      ['\"zeta\", secret hidden', String(quickSearchGridRows(rows, 'zeta', { hiddenColumns: ['secret'] }).length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Configurable quick search\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F33',
  title: 'Configurable quick search',
  description:
    'Quick search supports all, any and phrase modes and hidden columns.',
  expectedBehavior:
    'Modes change how terms combine and hidden columns are skipped by default.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseGridSearchTerms',
      description:
        'Quick search over rows: terms split on spaces, quoted phrases kept; modes all/any/phrase.',
    },
    {
      kind: 'Function',
      name: 'quickSearchGridRows',
      description: 'quickSearchGridRows',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { name: 'Ada Lovelace', city: 'London', secret: 'zeta' },
      { name: 'Alan Turing', city: 'Wilmslow', secret: 'alpha' },
    ];
    const pairs: [string, string][] = [
      [
        '"ada london" (all)',
        String(quickSearchGridRows(rows, 'ada london').length),
      ],
      [
        '"ada turing" (any)',
        String(quickSearchGridRows(rows, 'ada turing', { mode: 'any' }).length),
      ],
      [
        '"zeta", secret hidden',
        String(
          quickSearchGridRows(rows, 'zeta', { hiddenColumns: ['secret'] })
            .length,
        ),
      ],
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
      label: 'Configurable quick search',
    });
    void demo;
  },
} satisfies Example;

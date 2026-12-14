import { mountGridDemo } from './_demo/index.js';
import {
  orderColumnsForReading,
  nextColumnInReadingOrder,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, orderColumnsForReading, nextColumnInReadingOrder } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst cols = [{ id: 'name' }, { id: 'actions', pin: 'right' as const }, { id: 'id', pin: 'left' as const }, { id: 'city' }];\nconst next = nextColumnInReadingOrder(cols, 'id', 'next');\nconst last = nextColumnInReadingOrder(cols, 'city', 'next');\nreturn [\n  ['Declared order', cols.map((c) => c.id).join(', ')],\n  ['Reading, DOM and focus order', orderColumnsForReading(cols).map((c) => c.id).join(', ')],\n  ['Arrow right from id', next.id + ' (aria-colindex ' + next.ariaColIndex + ')'],\n  ['Arrow right from city', last.id + ' (aria-colindex ' + last.ariaColIndex + ')'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pinned Columns Reading and Focus Order\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F25',
  title: 'Pinned Columns Reading and Focus Order',
  description:
    'Pinned left and right columns keep DOM, reading and focus order equal to the visual order within each row.',
  expectedBehavior:
    'A row reads left pinned, then scrolling columns, then right pinned, and arrow focus follows the same order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'orderColumnsForReading',
      description: 'Columns in visual, DOM and reading order.',
    },
    {
      kind: 'Function',
      name: 'nextColumnInReadingOrder',
      description: 'Next or previous column for focus movement.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const cols = [
        { id: 'name' },
        { id: 'actions', pin: 'right' as const },
        { id: 'id', pin: 'left' as const },
        { id: 'city' },
      ];
      const next = nextColumnInReadingOrder(cols, 'id', 'next');
      const last = nextColumnInReadingOrder(cols, 'city', 'next');
      return [
        ['Declared order', cols.map((c) => c.id).join(', ')],
        [
          'Reading, DOM and focus order',
          orderColumnsForReading(cols)
            .map((c) => c.id)
            .join(', '),
        ],
        [
          'Arrow right from id',
          next.id + ' (aria-colindex ' + next.ariaColIndex + ')',
        ],
        [
          'Arrow right from city',
          last.id + ' (aria-colindex ' + last.ariaColIndex + ')',
        ],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Pinned Columns Reading and Focus Order',
    });
    void demo;
  },
} satisfies Example;

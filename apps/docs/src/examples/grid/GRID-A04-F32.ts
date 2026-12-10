import { mountGridDemo } from './_demo/index.js';
import { createProgressivePageLoader } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createProgressivePageLoader } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst l = createProgressivePageLoader<string>();\nconst first = l.begin(6);\nl.accept(first, { rows: ['a', 'b'], nextCursor: 'p2' });\nlet note = 'none';\nif (s.t) {\n  l.begin(6);\n  note = l.accept(first, { rows: ['c', 'd'], nextCursor: 'p3' }) === undefined ? 'old batch dropped' : 'accepted';\n} else {\n  l.accept(first, { rows: ['c', 'd'], nextCursor: 'p3' });\n  l.accept(first, { rows: ['e', 'f'] });\n}\nconst p = l.progress();\nreturn [\n  ['Loaded', p.loaded + ' of ' + String(p.total)],\n  ['Done', String(p.done)],\n  ['Late batch after a query change', note],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Progressive background page loading\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F32',
  title: 'Progressive background page loading',
  description:
    'The first page shows at once and server cursors continue in the background. Every accepted batch joins the current query generation and updates the progress.',
  expectedBehavior:
    'Batches of an older query generation are dropped, progress counts loaded rows against the total, and cancelling stops the walk.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createProgressivePageLoader',
      description: 'Background cursor walk with generations and progress.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const l = createProgressivePageLoader<string>();
      const first = l.begin(6);
      l.accept(first, { rows: ['a', 'b'], nextCursor: 'p2' });
      let note = 'none';
      if (s.t) {
        l.begin(6);
        note =
          l.accept(first, { rows: ['c', 'd'], nextCursor: 'p3' }) === undefined
            ? 'old batch dropped'
            : 'accepted';
      } else {
        l.accept(first, { rows: ['c', 'd'], nextCursor: 'p3' });
        l.accept(first, { rows: ['e', 'f'] });
      }
      const p = l.progress();
      return [
        ['Loaded', p.loaded + ' of ' + String(p.total)],
        ['Done', String(p.done)],
        ['Late batch after a query change', note],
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
      label: 'Progressive background page loading',
    });
    demo.toggle('Query changed mid-load', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;

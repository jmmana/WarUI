import { mountGridDemo } from './_demo/index.js';
import { GridFastScrollDefer } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridFastScrollDefer } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const d = new GridFastScrollDefer(3, 100);\n    d.update(6, 0);\n    const during = d.shouldDefer({ id: 'spark', deferrable: true, kind: 'rich' }, 20);\n    const text = d.shouldDefer({ id: 'name', deferrable: true, kind: 'text' }, 20);\n    d.update(0.5, 40);\n    const after = d.shouldDefer({ id: 'spark', deferrable: true, kind: 'rich' }, 200);\n    const pairs: [string, string][] = [\n      ['Chart cell while fast', String(during)],\n      ['Text cell while fast', String(text)],\n      ['Chart cell after settle', String(after)],\n      ['Settle delay', d.settleDelayMs + 'ms'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Fast-scroll placeholders\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F21',
  title: 'Fast-scroll placeholders',
  description: 'Rich deferrable cells show a placeholder while scrolling fast.',
  expectedBehavior:
    'Text cells always render; the chart column is deferred until the settle delay passes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridFastScrollDefer',
      description:
        'Decides which cells show placeholders while scrolling fast; plain text is never deferred.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const d = new GridFastScrollDefer(3, 100);
    d.update(6, 0);
    const during = d.shouldDefer(
      { id: 'spark', deferrable: true, kind: 'rich' },
      20,
    );
    const text = d.shouldDefer(
      { id: 'name', deferrable: true, kind: 'text' },
      20,
    );
    d.update(0.5, 40);
    const after = d.shouldDefer(
      { id: 'spark', deferrable: true, kind: 'rich' },
      200,
    );
    const pairs: [string, string][] = [
      ['Chart cell while fast', String(during)],
      ['Text cell while fast', String(text)],
      ['Chart cell after settle', String(after)],
      ['Settle delay', d.settleDelayMs + 'ms'],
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
      label: 'Fast-scroll placeholders',
    });
    void demo;
  },
} satisfies Example;

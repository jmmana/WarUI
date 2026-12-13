import { mountGridDemo } from './_demo/index.js';
import { GridDomPool } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridDomPool } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const pool = new GridDomPool(() => ({ text: '', reset() { this.text = ''; } }), 20);\n    let live = Array.from({ length: 10 }, () => pool.acquire());\n    for (let i = 0; i < 100; i++) { pool.release(live.shift()!); live.push(pool.acquire()); }\n    const s = pool.getPoolStats();\n    const pairs: [string, string][] = [\n      ['Created', String(s.created)],\n      ['Reused', String(s.reused)],\n      ['Pooled', String(s.pooled)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"DOM pooling and cell recycling\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F04',
  title: 'DOM pooling and cell recycling',
  description:
    'Scrolling 100 rows through a 10-row viewport recycles elements.',
  expectedBehavior: 'Created stays at the viewport size while reused grows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridDomPool',
      description:
        'Row element pool that recycles elements and scrubs stale state.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pool = new GridDomPool(
      () => ({
        text: '',
        reset() {
          this.text = '';
        },
      }),
      20,
    );
    let live = Array.from({ length: 10 }, () => pool.acquire());
    for (let i = 0; i < 100; i++) {
      pool.release(live.shift()!);
      live.push(pool.acquire());
    }
    const s = pool.getPoolStats();
    const pairs: [string, string][] = [
      ['Created', String(s.created)],
      ['Reused', String(s.reused)],
      ['Pooled', String(s.pooled)],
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
      label: 'DOM pooling and cell recycling',
    });
    void demo;
  },
} satisfies Example;

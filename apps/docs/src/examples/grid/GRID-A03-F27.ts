import { mountGridDemo } from './_demo/index.js';
import { createAsyncComputed } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createAsyncComputed } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst states: Record<string, string> = { 'A-100': 'pending', 'A-200': 'pending' };\nconst c = createAsyncComputed<string, string>({ review: s.t, load: (code) => Promise.resolve('Supplier of ' + code) });\nvoid c.request('r1', 'A-100').then(() => {\n  states['A-100'] = c.state('r1')?.status ?? 'pending';\n});\nvoid c.request('r2', 'A-200');\nreturn [\n  ['Lookups started', Object.keys(states).join(', ')],\n  ['Mode', s.t ? 'review: results wait for approval and stored data is unchanged' : 'direct: results apply when they arrive'],\n  ['Stored value right now', c.value('r1') ?? 'none yet'],\n  ['Concurrency limit', '4 lookups at a time'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Async computed values\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A03-F27',
  title: 'Async computed values',
  description:
    'Computed cells resolve from cancellable, bounded requests. A newer input aborts the earlier lookup, failures expose retry, and review mode holds a result until approval.',
  expectedBehavior:
    'Changing an input aborts its earlier lookup, failures can be retried within the concurrency limit, and review mode leaves stored data unchanged until approval.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createAsyncComputed',
      description:
        'Bounded, cancellable async computed cells with retry and approval.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const states: Record<string, string> = {
        'A-100': 'pending',
        'A-200': 'pending',
      };
      const c = createAsyncComputed<string, string>({
        review: s.t,
        load: (code) => Promise.resolve('Supplier of ' + code),
      });
      void c.request('r1', 'A-100').then(() => {
        states['A-100'] = c.state('r1')?.status ?? 'pending';
      });
      void c.request('r2', 'A-200');
      return [
        ['Lookups started', Object.keys(states).join(', ')],
        [
          'Mode',
          s.t
            ? 'review: results wait for approval and stored data is unchanged'
            : 'direct: results apply when they arrive',
        ],
        ['Stored value right now', c.value('r1') ?? 'none yet'],
        ['Concurrency limit', '4 lookups at a time'],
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
      label: 'Async computed values',
    });
    demo.toggle('Review before applying', true, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;

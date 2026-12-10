import { mountGridDemo } from './_demo/index.js';
import { resolvePinSide, orderPinnedColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['id:start', 'name:', 'status:end', 'actions:right'];

const snippet =
  "import { defineWarGrid, resolvePinSide, orderPinnedColumns } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { dir: \"ltr\" };\nconst inputs: string[] = ['id:start','name:','status:end','actions:right'];\nconst compute = (v: string): string => (() => { const [id, pin] = v.split(':'); return String(resolvePinSide((pin || false) as 'start', s.dir as 'ltr')) + ' (' + id + ')'; })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pinned-side semantics in RTL (start/end pinning)\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Column:pin\", width: 260 },\n  { id: 'result', field: 'result', header: \"Physical side\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F15',
  title: 'Pinned-side semantics in RTL (start/end pinning)',
  description:
    'Pinning to start or end follows the reading direction, while left and right stay physical.',
  expectedBehavior:
    'Switching to RTL moves start-pinned columns to the right edge; left and right pins do not move.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolvePinSide',
      description: 'Physical side of a logical pin.',
    },
    {
      kind: 'Function',
      name: 'orderPinnedColumns',
      description: 'Display order of pinned and free columns.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { dir: 'ltr' };
    const compute = (v: string): string =>
      (() => {
        const [id, pin] = v.split(':');
        return (
          String(resolvePinSide((pin || false) as 'start', s.dir as 'ltr')) +
          ' (' +
          id +
          ')'
        );
      })();
    const pairs = (): [string, string][] =>
      inputs.map((v): [string, string] => [v, compute(v)]);
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Column:pin', width: 260 },
        { id: 'result', field: 'result', header: 'Physical side', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Pinned-side semantics in RTL (start/end pinning)',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Direction',
      [
        ['ltr', 'ltr'],
        ['rtl', 'rtl'],
      ],
      (value) => {
        s.dir = value;
        update();
      },
      'ltr',
    );
  },
} satisfies Example;

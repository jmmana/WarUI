import {
  createCalculatedColumns,
  isGridExpressionError,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const calc = createCalculatedColumns({ fields: ["age"], columns: [{ id: "double", expression: "age * 2", dependsOn: ["age"] }] });
calc.getValue(row, "double");`;

export default {
  featureId: 'GRID-A26-F12',
  title: 'Calculated columns',
  description:
    'Expression columns run in a sandbox and recompute only rows whose dependencies changed.',
  expectedBehavior:
    'Evaluating all rows twice recomputes once per row; editing one row recomputes just that row; unsafe expressions yield an error value.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCalculatedColumns',
      description:
        'Calculated columns with dependsOn caching and recompute notifications.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, {
      grid,
      label: 'First grid',
      height: 260,
    });
    const second = createPeopleGrid(500);
    mountGridView(demo.box('Second grid'), second, {
      label: 'Second grid',
      height: 220,
    });
    void second;
    const rows = grid.getVisibleRows() as unknown as { age: number }[];
    const calc = createCalculatedColumns<{ age: number }>({
      fields: ['age'],
      columns: [
        { id: 'double', expression: 'age * 2', dependsOn: ['age'] },
        { id: 'evil', expression: 'globalThis', dependsOn: [] },
      ],
    });
    const count = demo.output('Recompute count', '0', 'Calculated column');
    const safety = demo.output('Sandbox result', '', 'Calculated column');
    const evaluate = () => {
      for (const r of rows) calc.getValue(r, 'double');
      count.value = String(calc.getRecomputeCount('double'));
    };
    demo.button('Evaluate all rows', evaluate);
    demo.button('Change one row age', () => {
      const r = rows[0];
      if (r) r.age += 1;
      evaluate();
    });
    demo.button('Try unsafe expression', () => {
      safety.value = isGridExpressionError(
        calc.getValue(rows[0] ?? { age: 0 }, 'evil'),
      )
        ? 'Blocked'
        : 'Allowed';
    });
  },
} satisfies Example;

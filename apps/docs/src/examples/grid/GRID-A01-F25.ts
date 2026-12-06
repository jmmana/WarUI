import {
  createGrid,
  createGridEnvironment,
  type GridApi,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo, mountGridView } from './_demo/index.js';

const source = `const environment = createGridEnvironment();
const a = createGrid({ rows: shared, columns, environment, instanceId: 'grid-a' });
const b = createGrid({ rows: shared, columns, environment, instanceId: 'grid-b' });
a.setSort([{ columnId: 'n', direction: 'desc' }]); // b is untouched
a.dispose();                                         // b keeps working
a.getInstanceId();                                   // 'grid-a'`;

interface Row {
  id: string;
  n: number;
}

export default {
  featureId: 'GRID-A01-F25',
  title: 'Multi-instance isolation and SSR safety',
  description:
    'Grids share no mutable globals: instances in one environment only share an id registry and reference-counted listeners.',
  expectedBehavior:
    'Sorting or selecting in one grid never changes another. Disposing grid 2 leaves the others functional. SSR mode builds the grids without touching the DOM, then hydrates them into interactive grids.',
  controls: [
    {
      name: 'ssr',
      label: 'Simulate SSR pre-render then hydrate',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createGrid',
      description: 'Accepts instanceId and environment.',
    },
    {
      kind: 'Method',
      name: 'getInstanceId',
      description: 'The unique id of the instance.',
    },
    {
      kind: 'Function',
      name: 'createGridEnvironment',
      description: 'Creates an isolated id registry with shared listeners.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const shared: readonly Row[] = Object.freeze(
      Array.from({ length: 6 }, (_, i) =>
        Object.freeze({ id: `r${i + 1}`, n: i + 1 }),
      ),
    );
    const environment = createGridEnvironment({
      server: values.ssr === true,
    });
    const pre = environment.isServer();
    const makeGrid = (index: number) =>
      createGrid<Row>({
        batching: 'sync',
        rows: shared,
        columns: [
          { id: 'id', field: 'id', header: 'Id', width: 90, sortable: true },
          { id: 'n', field: 'n', header: 'N', width: 90, sortable: true },
        ],
        getRowId: (row) => row.id,
        environment,
        instanceId: `grid-${index + 1}`,
        accessibleName: `Grid ${index + 1}`,
      });
    const grids: (GridApi<Row> | undefined)[] = [0, 1, 2, 3].map(makeGrid);
    const first = grids[0];
    if (!first) return;
    const demo = mountGridDemo<Row>(target, {
      grid: first,
      label: 'Grid 1',
      height: 190,
      editable: false,
    });
    const outputs = [0, 1, 2, 3].map((i) =>
      demo.output(`Grid ${i + 1} status`, '', `Grid ${i + 1}`),
    );
    const paint = (index: number) => {
      const api = grids[index];
      const out = outputs[index];
      if (!out) return;
      out.value = api
        ? `${api.getInstanceId()}: ${api
            .getVisibleRows()
            .map((row) => row.id)
            .join(' ')}; selected: ${api.getSelectedCount()}`
        : `grid-${index + 1}: disposed`;
    };
    for (let i = 0; i < 4; i++) {
      const api = grids[i];
      if (api && i > 0)
        mountGridView<Row>(demo.box(`Grid ${i + 1}`), api, {
          label: `Grid ${i + 1}`,
          height: 190,
        });
      // Header clicks and row selection inside each grid report here too.
      api?.subscribe(
        (state) => state.version,
        () => paint(i),
      );
      demo.button(`Sort grid ${i + 1}`, () => {
        grids[i]?.setSort([{ columnId: 'n', direction: 'desc' }]);
        paint(i);
      });
      demo.button(`Select in grid ${i + 1}`, () => {
        grids[i]?.selectRows(['r1']);
        paint(i);
      });
    }
    const mode = demo.output(
      'Environment mode',
      pre
        ? 'SSR pre-render: grids built without a DOM, hydrating...'
        : 'Client mode',
      'Environment',
    );
    demo.button('Dispose grid 2', () => {
      grids[1]?.dispose();
      grids[1] = undefined;
      paint(1);
    });
    for (let i = 0; i < 4; i++) paint(i);
    if (pre) {
      queueMicrotask(() => {
        mode.value = 'Hydrated: grids are interactive';
      });
    }
  },
} satisfies Example;

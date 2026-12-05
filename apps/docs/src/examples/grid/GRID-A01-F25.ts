import {
  createGrid,
  createGridEnvironment,
  type GridApi,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
    const doc = target.ownerDocument;
    const shared: readonly Row[] = Object.freeze(
      Array.from({ length: 6 }, (_, i) =>
        Object.freeze({ id: `r${i + 1}`, n: i + 1 }),
      ),
    );
    const environment = createGridEnvironment({
      server: values.ssr === true,
    });
    const pre = environment.isServer();
    const grids: (GridApi<Row> | undefined)[] = [];
    const panels: HTMLElement[] = [];
    const makeGrid = (index: number) =>
      createGrid<Row>({
        batching: 'sync',
        rows: shared,
        columns: [
          { id: 'id', field: 'id', sortable: true },
          { id: 'n', field: 'n', sortable: true },
        ],
        getRowId: (row) => row.id,
        environment,
        instanceId: `grid-${index + 1}`,
        accessibleName: `Grid ${index + 1}`,
      });
    const paint = (index: number) => {
      const panel = panels[index];
      const api = grids[index];
      if (!panel) return;
      const text = panel.querySelector('[role="status"]');
      if (text)
        text.textContent = api
          ? `${api.getInstanceId()}: ${api
              .getVisibleRows()
              .map((row) => row.id)
              .join(' ')}; selected: ${api.getSelectedCount()}`
          : `grid-${index + 1}: disposed`;
    };
    for (let i = 0; i < 4; i++) {
      const panel = doc.createElement('section');
      panel.setAttribute('aria-label', `Grid ${i + 1}`);
      const status = doc.createElement('p');
      status.setAttribute('role', 'status');
      panel.append(
        action(doc, `Sort grid ${i + 1}`, () => {
          grids[i]?.setSort([{ columnId: 'n', direction: 'desc' }]);
          paint(i);
        }),
        action(doc, `Select in grid ${i + 1}`, () => {
          grids[i]?.selectRows(['r1']);
          paint(i);
        }),
        status,
      );
      panels.push(panel);
      grids.push(makeGrid(i));
    }
    const mode = doc.createElement('p');
    mode.setAttribute('role', 'status');
    mode.textContent = pre
      ? 'SSR pre-render: grids built without a DOM, hydrating...'
      : 'Client mode';
    target.append(
      action(doc, 'Dispose grid 2', () => {
        grids[1]?.dispose();
        grids[1] = undefined;
        paint(1);
      }),
      mode,
      ...panels,
    );
    for (let i = 0; i < 4; i++) paint(i);
    if (pre) {
      queueMicrotask(() => {
        mode.textContent = 'Hydrated: grids are interactive';
      });
    }
  },
} satisfies Example;

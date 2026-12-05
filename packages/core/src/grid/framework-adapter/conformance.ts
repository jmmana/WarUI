import { createGrid } from '../create-grid.js';
import {
  createGridAdapter,
  type GridAdapter,
  type GridAdapterProps,
} from './adapter.js';

export interface GridConformanceRow {
  readonly id: string;
  readonly name: string;
  readonly age: number;
}

/** What a framework binding provides so the shared suite can drive it. */
export interface GridAdapterHarness {
  readonly name: string;
  mount(
    props: GridAdapterProps<GridConformanceRow>,
  ): Promise<MountedGridAdapter>;
}

export interface MountedGridAdapter {
  /** The element the binding rendered into (the grid root is inside it). */
  readonly container: Element;
  /** The kernel behind the binding (`adapter.getApi()` reaches the core). */
  readonly adapter: GridAdapter<GridConformanceRow>;
  /** Passes new props through the framework's own prop mechanism. */
  update(props: GridAdapterProps<GridConformanceRow>): Promise<void>;
  unmount(): Promise<void>;
}

export interface GridConformanceScenario {
  readonly id: string;
  readonly title: string;
  run(harness: GridAdapterHarness): Promise<void>;
}

export interface GridConformanceReport {
  readonly adapter: string;
  readonly passed: boolean;
  readonly results: readonly {
    readonly id: string;
    readonly title: string;
    readonly passed: boolean;
    readonly error?: string;
  }[];
}

export const gridConformanceRows: readonly GridConformanceRow[] = Object.freeze(
  [
    { id: 'r1', name: 'Ada', age: 36 },
    { id: 'r2', name: 'Grace', age: 85 },
    { id: 'r3', name: 'Linus', age: 54 },
    { id: 'r4', name: 'Margaret', age: 87 },
    { id: 'r5', name: 'Alan', age: 41 },
  ],
);

/** Props used by every scenario; tests and the docs demo share them. */
export const gridConformanceProps =
  (): GridAdapterProps<GridConformanceRow> => ({
    rows: gridConformanceRows,
    columns: [
      { id: 'name', field: 'name', header: 'Name', sortable: true },
      { id: 'age', field: 'age', header: 'Age', sortable: true },
    ],
    getRowId: getGridConformanceRowId,
    label: 'People',
  });
export const getGridConformanceRowId = (row: GridConformanceRow) => row.id;

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
const same = (a: unknown, b: unknown, what: string) =>
  check(
    JSON.stringify(a) === JSON.stringify(b),
    `${what}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`,
  );
const keysOf = (patch: object | undefined) => Object.keys(patch ?? {}).sort();
const gridRoot = (mounted: MountedGridAdapter) => {
  const root = mounted.container.querySelector('[data-war-grid-view]');
  check(root, 'the grid root is missing');
  return root as HTMLElement;
};
const ids = (mounted: MountedGridAdapter) =>
  mounted.adapter.getView().rows.map((row) => row.id);

/** Expected ids straight from a headless core, with no adapter involved. */
function referenceIds(props: GridAdapterProps<GridConformanceRow>): string[] {
  const core = createGrid<GridConformanceRow>({
    rows: props.rows,
    columns: props.columns,
    batching: 'sync',
    getRowId: getGridConformanceRowId,
    pipeline: {
      ...(props.pageSize !== undefined && { pageSize: props.pageSize }),
    },
  });
  if (props.sort) core.setSort(props.sort);
  const result = core.getVisibleRows().map((row) => row.id);
  core.dispose();
  return result;
}

/** Normalised markup of the grid root, without instance-specific data. */
export function gridMarkup(root: Element): string {
  const clone = root.cloneNode(true) as Element;
  for (const element of [clone, ...Array.from(clone.querySelectorAll('*'))]) {
    element.removeAttribute('style');
    element.removeAttribute('tabindex');
  }
  return clone.outerHTML;
}

async function withMounted(
  harness: GridAdapterHarness,
  props: GridAdapterProps<GridConformanceRow>,
  run: (mounted: MountedGridAdapter) => Promise<void>,
): Promise<void> {
  const mounted = await harness.mount(props);
  try {
    await mounted.adapter.settled();
    await run(mounted);
  } finally {
    await mounted.unmount();
  }
}

const press = (target: Element, key: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );

export const gridConformanceScenarios: readonly GridConformanceScenario[] = [
  {
    id: 'initial-render',
    title: 'Renders the core row model and ARIA grid structure',
    run: (harness) =>
      withMounted(harness, gridConformanceProps(), (mounted) => {
        const root = gridRoot(mounted);
        check(root.getAttribute('role') === 'grid', 'root role is not grid');
        same(root.getAttribute('aria-label'), 'People', 'accessible name');
        same(root.getAttribute('aria-rowcount'), '6', 'aria-rowcount');
        same(ids(mounted), referenceIds(gridConformanceProps()), 'row order');
        return Promise.resolve();
      }),
  },
  {
    id: 'sort-minimal-diff',
    title: 'A sort prop change is one minimal setOptions patch',
    run: (harness) =>
      withMounted(harness, gridConformanceProps(), async (mounted) => {
        const before = mounted.adapter.getStats();
        const props = {
          ...gridConformanceProps(),
          sort: [{ columnId: 'age', direction: 'desc' as const }],
        };
        await mounted.update(props);
        await mounted.adapter.settled();
        same(keysOf(mounted.adapter.getLastPatch()), ['sort'], 'patch keys');
        same(
          mounted.adapter.getStats().coresCreated,
          before.coresCreated,
          'cores created',
        );
        same(ids(mounted), referenceIds(props), 'sorted order');
        const header = gridRoot(mounted).querySelectorAll(
          '[role=columnheader]',
        )[1];
        same(header?.getAttribute('aria-sort'), 'descending', 'aria-sort');
      }),
  },
  {
    id: 'page-size-diff',
    title: 'A page size change is one patch and keeps aria-rowcount',
    run: (harness) =>
      withMounted(harness, gridConformanceProps(), async (mounted) => {
        await mounted.update({ ...gridConformanceProps(), pageSize: 2 });
        await mounted.adapter.settled();
        same(keysOf(mounted.adapter.getLastPatch()), ['pageSize'], 'patch');
        same(mounted.adapter.getView().rows.length, 2, 'visible rows');
        same(gridRoot(mounted).getAttribute('aria-rowcount'), '6', 'rowcount');
      }),
  },
  {
    id: 'stable-props',
    title: 'Equal props re-created by a render produce no patch',
    run: (harness) =>
      withMounted(harness, gridConformanceProps(), async (mounted) => {
        const before = mounted.adapter.getStats().patches;
        await mounted.update(gridConformanceProps());
        await mounted.adapter.settled();
        same(mounted.adapter.getStats().patches, before, 'patch count');
      }),
  },
  {
    id: 'structural-rebuild',
    title: 'A selection mode change rebuilds the core and keeps the sort',
    run: (harness) =>
      withMounted(harness, gridConformanceProps(), async (mounted) => {
        mounted.adapter
          .getApi()
          .setSort([{ columnId: 'name', direction: 'asc' }]);
        await mounted.adapter.settled();
        const first = mounted.adapter.getApi();
        await mounted.update({
          ...gridConformanceProps(),
          selectionMode: 'multi',
        });
        await mounted.adapter.settled();
        same(
          keysOf(mounted.adapter.getLastPatch()),
          ['selectionMode'],
          'patch',
        );
        check(first.isDisposed(), 'the previous core was not disposed');
        same(
          mounted.adapter.getView().sort,
          [{ columnId: 'name', direction: 'asc' }],
          'sort after rebuild',
        );
        same(
          gridRoot(mounted).getAttribute('aria-multiselectable'),
          'true',
          'aria-multiselectable',
        );
      }),
  },
  {
    id: 'keyboard',
    title: 'Keyboard sorts from a header and selects a row',
    run: (harness) =>
      withMounted(harness, gridConformanceProps(), async (mounted) => {
        const root = gridRoot(mounted);
        const header = root.querySelector('[role=columnheader]');
        check(header, 'no header cell');
        same(header.getAttribute('tabindex'), '0', 'initial tab stop');
        press(header, 'Enter');
        await mounted.adapter.settled();
        same(ids(mounted), ['r1', 'r5', 'r2', 'r3', 'r4'], 'sorted by name');
        press(
          gridRoot(mounted).querySelector('[role=columnheader]') ?? root,
          'ArrowDown',
        );
        const cell = gridRoot(mounted).querySelector(
          '[role=gridcell][tabindex="0"]',
        );
        check(cell, 'focus did not move to the first row');
        press(cell, ' ');
        await mounted.adapter.settled();
        same(mounted.adapter.getView().selection, ['r1'], 'selection');
        same(
          gridRoot(mounted)
            .querySelector('[data-row-id=r1]')
            ?.getAttribute('aria-selected'),
          'true',
          'aria-selected',
        );
      }),
  },
  {
    id: 'aria-parity',
    title: 'The ARIA output equals the core reference view',
    run: async (harness) => {
      const props = {
        ...gridConformanceProps(),
        sort: [{ columnId: 'age', direction: 'asc' as const }],
        pageSize: 3,
      };
      const host = document.createElement('div');
      const reference = createGridAdapter(props);
      await reference.attach(host);
      await reference.settled();
      const expected = gridMarkup(
        host.querySelector('[data-war-grid-view]') ?? host,
      );
      reference.dispose();
      await withMounted(harness, props, (mounted) => {
        same(gridMarkup(gridRoot(mounted)), expected, 'grid markup');
        return Promise.resolve();
      });
    },
  },
  {
    id: 'dispose-on-unmount',
    title: 'Unmounting disposes the core',
    run: async (harness) => {
      const mounted = await harness.mount(gridConformanceProps());
      await mounted.adapter.settled();
      const api = mounted.adapter.getApi();
      await mounted.unmount();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
      check(mounted.adapter.isDisposed(), 'the adapter is not disposed');
      check(api.isDisposed(), 'the core is not disposed');
    },
  },
];

/** Runs every scenario against one adapter and reports pass or fail per scenario. */
export async function runGridAdapterConformance(
  harness: GridAdapterHarness,
): Promise<GridConformanceReport> {
  const results = [];
  for (const scenario of gridConformanceScenarios) {
    try {
      await scenario.run(harness);
      results.push({ id: scenario.id, title: scenario.title, passed: true });
    } catch (error) {
      results.push({
        id: scenario.id,
        title: scenario.title,
        passed: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return {
    adapter: harness.name,
    passed: results.every((result) => result.passed),
    results,
  };
}

/** Harness for `createGridAdapter` used directly (the reference binding). */
export function coreGridAdapterHarness(
  doc: Document = document,
): GridAdapterHarness {
  return {
    name: 'core',
    mount(props) {
      const container = doc.createElement('div');
      doc.body.append(container);
      const adapter = createGridAdapter(props);
      return adapter.attach(container).then(() => ({
        container,
        adapter,
        update: (next) => {
          adapter.update(next);
          return Promise.resolve();
        },
        unmount: () => {
          adapter.detach();
          container.remove();
          return Promise.resolve();
        },
      }));
    },
  };
}

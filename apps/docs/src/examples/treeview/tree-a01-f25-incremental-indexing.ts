import type { Example } from '../../lib/examples';
import { TreeIndexer } from '../../../../../packages/core/src/treeview/index.js';

interface Sku {
  id: string;
  parentId: string | undefined;
  name: string;
  stock: number;
}

const CATEGORIES = 200;

function makeRows(count: number): Sku[] {
  const rows: Sku[] = [];
  for (let i = 0; i < count; i++) {
    rows.push(
      i < CATEGORIES
        ? { id: `c${i}`, parentId: undefined, name: `Category ${i}`, stock: 0 }
        : {
            id: `sku-${i}`,
            parentId: `c${i % CATEGORIES}`,
            name: `SKU ${i}`,
            stock: i % 97,
          },
    );
  }
  return rows;
}

/** Copies the rows and edits about 5% of them, using a fixed seed. */
function diffRows(rows: readonly Sku[]): Sku[] {
  let seed = 12345;
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  return rows.map((row) =>
    random() < 0.05 ? { ...row, stock: row.stock + 1 } : row,
  );
}

const stops = new WeakMap<HTMLElement, () => void>();

const example: Example = {
  featureId: 'TREE-A01-F25',
  title: 'Large-dataset incremental indexing',
  description:
    'Indexes and reconciles 100k or more flat rows in chunks so the main thread stays responsive, and reports progress. Documented targets on a reference device: build 100k rows in under 1 s and reconcile a 5% diff in under 150 ms. The timings shown below are measured on your device and are not those targets.',
  expectedBehavior:
    'In chunked mode the FPS meter stays interactive and the progress bar advances. In sync mode the page freezes for the duration of the build. A 5% diff reload reports how many rows were added, updated and removed.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'indexingMode',
      type: "'sync' | 'chunked'",
      description:
        'Chunked mode yields to the main thread at least every chunkBudgetMs (8 ms by default).',
    },
    {
      kind: 'property',
      name: 'indexProgress',
      type: 'number',
      description: 'Progress of the running load from 0 to 1.',
    },
    {
      kind: 'property',
      name: 'ready',
      type: 'boolean',
      description:
        'True once an index exists and no load is running. busy is true during the initial index only and maps to aria-busy.',
    },
    {
      kind: 'method',
      name: 'whenReady',
      type: '(action: () => void) => void',
      description:
        'Queues expansion or selection changes made during indexing and applies them once it completes.',
    },
  ],
  controls: [
    {
      name: 'rows',
      label: 'Row count',
      type: 'select',
      default: '100000',
      options: [
        { value: '10000', label: '10,000' },
        { value: '100000', label: '100,000' },
        { value: '250000', label: '250,000' },
      ],
    },
    {
      name: 'mode',
      label: 'indexingMode',
      type: 'select',
      default: 'chunked',
      options: [
        { value: 'sync', label: 'sync' },
        { value: 'chunked', label: 'chunked' },
      ],
    },
    {
      name: 'budget',
      label: 'Chunk budget (ms)',
      type: 'number',
      default: 8,
      min: 0,
      max: 100,
    },
    {
      name: 'diffReload',
      label: 'Trigger a 5% random diff reload',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: {
    html: `import { TreeIndexer } from '@warlockcode/warui-core';

const indexer = new TreeIndexer({
  getKey: (row) => row.id,
  getParentKey: (row) => row.parentId,
  indexingMode: 'chunked',
  chunkBudgetMs: 8,
  onProgress: (p) => (bar.setAttribute('aria-valuenow', String(Math.round(p * 100)))),
});

await indexer.load(rows);
indexer.whenReady(() => expandCategory('c1'));`,
    react: `import { TreeIndexer } from '@warlockcode/warui-core';
import { useEffect, useMemo } from 'react';

// No React wrapper exists for this API yet: use the framework-free core.
const indexer = useMemo(
  () => new TreeIndexer({ getKey: (r) => r.id, getParentKey: (r) => r.parentId, indexingMode: 'chunked' }),
  [],
);
useEffect(() => {
  void indexer.load(rows);
  return () => indexer.cancel();
}, [rows]);`,
    angular: `import { TreeIndexer } from '@warlockcode/warui-core';

// No Angular wrapper exists for this API yet: use the framework-free core.
private readonly indexer = new TreeIndexer({
  getKey: (r: Sku) => r.id,
  getParentKey: (r: Sku) => r.parentId,
  indexingMode: 'chunked',
});

ngOnChanges() { void this.indexer.load(this.rows); }
ngOnDestroy() { this.indexer.cancel(); }`,
    vue: `import { TreeIndexer } from '@warlockcode/warui-core';
import { onBeforeUnmount, watch } from 'vue';

// No Vue wrapper exists for this API yet: use the framework-free core.
const indexer = new TreeIndexer({ getKey: (r) => r.id, getParentKey: (r) => r.parentId, indexingMode: 'chunked' });
watch(() => props.rows, (rows) => void indexer.load(rows), { immediate: true });
onBeforeUnmount(() => indexer.cancel());`,
    blazor: `// No WarUI.Blazor wrapper exists for this API yet.
// The indexer is a TypeScript core API; call it through JS interop from OnAfterRenderAsync:
await Js.InvokeVoidAsync("warui.treeIndexer.load", rows);`,
  },
  render(target, values) {
    stops.get(target)?.();
    target.replaceChildren();

    const count = Number(values['rows']) || 10000;
    const budget = Number(values['budget']);

    const panel = document.createElement('div');
    const bar = document.createElement('div');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Indexing progress');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', '0');
    bar.style.cssText =
      'height:12px;border:1px solid currentColor;margin-bottom:8px;';
    const fill = document.createElement('div');
    fill.style.cssText = 'height:100%;width:0;background:currentColor;';
    bar.append(fill);
    const fps = document.createElement('p');
    fps.textContent = 'FPS: measuring';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Reload with 5% diff';
    button.disabled = true;
    panel.append(bar, fps, status, button);
    target.append(panel);

    let stopped = false;
    let frame = 0;
    let current: Sku[] = [];

    const indexer = new TreeIndexer<Sku>({
      getKey: (row) => row.id,
      getParentKey: (row) => row.parentId,
      indexingMode: values['mode'] === 'sync' ? 'sync' : 'chunked',
      chunkBudgetMs: Number.isFinite(budget) && budget >= 0 ? budget : 8,
      onProgress: (progress) => {
        const percent = Math.round(progress * 100);
        bar.setAttribute('aria-valuenow', String(percent));
        fill.style.width = `${percent}%`;
        panel.setAttribute('aria-busy', String(indexer.busy));
      },
    });

    stops.set(target, () => {
      stopped = true;
      cancelAnimationFrame(frame);
      indexer.cancel();
    });

    let frames = 0;
    let last = performance.now();
    const tick = (time: number): void => {
      frames++;
      if (time - last >= 1000) {
        fps.textContent = `FPS: ${Math.round((frames * 1000) / (time - last))}`;
        frames = 0;
        last = time;
      }
      if (!stopped && (target.isConnected || frames < 5))
        frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const run = async (rows: Sku[], label: string): Promise<void> => {
      button.disabled = true;
      const started = performance.now();
      const applied = await indexer.load(rows);
      if (stopped || !applied) return;
      current = rows;
      const stats = indexer.reconcileStats;
      status.textContent = `${label}: ${rows.length} rows in ${Math.round(performance.now() - started)} ms across ${stats?.chunks ?? 1} chunk(s); added ${stats?.added ?? 0}, updated ${stats?.updated ?? 0}, removed ${stats?.removed ?? 0}.`;
      button.disabled = false;
    };

    button.addEventListener('click', () => {
      void run(diffRows(current), '5% diff reload');
    });

    status.textContent = 'Indexing...';
    void run(makeRows(count), 'Initial index').then(() => {
      if (!stopped && values['diffReload'] === true)
        return run(diffRows(current), '5% diff reload');
      return undefined;
    });
  },
};

export default example;
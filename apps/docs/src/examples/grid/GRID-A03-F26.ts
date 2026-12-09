import {
  cellFlashCss,
  createAsyncTransactions,
  createCellFlasher,
  createFrameMeter,
  createGrid,
  createRowTransactions,
  paintFlashElement,
  type GridApi,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Tick {
  id: string;
  price: number;
}

const source = `const stream = createAsyncTransactions({
  transactions: createRowTransactions(grid, { getRowId: (r) => r.id }),
  getRowId: (r) => r.id,
  asyncTransactionWaitMillis: 50,
  onBatchApplied: (result) => flashVisible(result.update),
});
setInterval(() => stream.applyTransactionAsync({ update: ticks() }), 100);
const meter = createFrameMeter(); meter.start();
console.log(stream.getPerformanceStats(), meter.getStats());`;

export default {
  featureId: 'GRID-A03-F26',
  title: 'High-frequency streaming stress demo',
  description:
    'Streaming updates, batching and flashing at scale, with live frame and batch metrics. Numbers shown are measured on your machine, not claims.',
  expectedBehavior:
    'The list stays scrollable while updates stream in. The metrics panel shows measured frames per second, batch times and dropped changes. Announcements are suppressed.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'applyTransactionAsync',
      description: 'Queues a transaction for the next batch.',
    },
    {
      kind: 'Property',
      name: 'asyncTransactionWaitMillis',
      description: 'Quiet period before a batch is applied.',
    },
    {
      kind: 'Method',
      name: 'getPerformanceStats',
      description: 'Batch counts, timings, pending and dropped changes.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const style = doc.createElement('style');
    style.textContent = cellFlashCss;
    target.append(style);
    const settings = { rows: 10000, rate: 1000, flash: true, wait: 50 };
    const build = () =>
      createGrid<Tick>({
        batching: 'sync',
        development: false,
        rows: Array.from({ length: settings.rows }, (_, i) => ({
          id: `t${i}`,
          price: 100,
        })),
        columns: [
          { id: 'id', field: 'id', header: 'Tick', width: 200 },
          { id: 'price', field: 'price', header: 'Price', width: 200 },
        ],
        getRowId: (r) => r.id,
      });
    let grid: GridApi<Tick> = build();
    // Persistent price elements, so a flash survives redraws.
    const cells = new Map<string, HTMLElement>();
    const demo = mountGridDemo(target, {
      grid,
      label: 'Streaming rows',
      rowId: (r) => r.id,
      renderCell: (host: HTMLElement, row: Tick, columnId: string) => {
        if (columnId !== 'price') return false;
        let el = cells.get(row.id);
        if (!el) {
          el = doc.createElement('span');
          el.dataset['index'] = row.id.slice(1);
          el.append(doc.createElement('span'));
          cells.set(row.id, el);
        }
        el.firstElementChild!.textContent = row.price.toFixed(2);
        host.append(el);
        return true;
      },
    });
    demo.root.style.setProperty(
      '--war-flash-fg',
      'var(--war-color-on-surface)',
    );
    for (const name of ['up', 'down', 'neutral'])
      demo.root.style.setProperty(
        `--war-flash-${name}`,
        'var(--war-color-primary-container)',
      );
    const panel = demo.box('Metrics');
    panel.setAttribute('aria-live', 'off');
    const metrics = doc.createElement('p');
    panel.append(metrics);

    let stop = () => undefined as void;
    const start = () => {
      const current = grid;
      const flasher = createCellFlasher({
        enableCellChangeFlash: settings.flash,
        flashDuration: 200,
        fadeDuration: 400,
        isVisible: (rowId) => cells.get(rowId)?.isConnected === true,
        paint: (paint, cell) => {
          const el = cells.get(cell.rowId);
          if (el) paintFlashElement(el, paint);
        },
      });
      const prices = new Map<string, number>();
      const stream = createAsyncTransactions<Tick>({
        transactions: createRowTransactions(current, {
          getRowId: (r) => r.id,
        }),
        getRowId: (r) => r.id,
        asyncTransactionWaitMillis: settings.wait,
        onBatchApplied: (result) => {
          for (const node of result.update) {
            const previousValue = prices.get(node.id) ?? 100;
            prices.set(node.id, node.data.price);
            flasher.cellChanged({
              rowId: node.id,
              columnId: 'price',
              previousValue,
              value: node.data.price,
            });
          }
        },
      });
      const meter = createFrameMeter();
      meter.start();
      let seq = 0;
      const perTick = Math.max(1, Math.round(settings.rate / 20));
      const timer = setInterval(() => {
        if (!target.isConnected) {
          stop();
          return;
        }
        const update: Tick[] = [];
        for (let k = 0; k < perTick; k++) {
          seq += 1;
          const i = (seq * 7919) % settings.rows;
          update.push({ id: `t${i}`, price: 100 + (seq % 50) + k / 100 });
        }
        stream.applyTransactionAsync({ update });
      }, 50);
      const report = setInterval(() => {
        const s = stream.getPerformanceStats();
        const f = meter.getStats();
        metrics.textContent = `FPS ${f.fps.toFixed(0)}; worst frame ${f.worstFrameMs.toFixed(0)} ms; batches ${s.batchesApplied}; last batch ${s.lastBatchMs.toFixed(1)} ms; max batch ${s.maxBatchMs.toFixed(1)} ms; rows changed ${s.rowsChanged}; dropped ${s.droppedRows}`;
      }, 500);
      stop = () => {
        clearInterval(timer);
        clearInterval(report);
        meter.stop();
        stream.dispose();
        flasher.dispose();
      };
    };
    const restart = () => {
      stop();
      cells.clear();
      const previous = grid;
      grid = build();
      demo.setGrid(grid);
      previous.dispose();
      start();
    };
    const number = (
      label: string,
      key: 'rows' | 'rate' | 'wait',
      min: number,
      max: number,
    ) => {
      const input = demo.input(
        label,
        {
          type: 'number',
          min: String(min),
          max: String(max),
          value: String(settings[key]),
        },
        () => undefined,
      );
      input.addEventListener('change', () => {
        settings[key] = Math.min(
          max,
          Math.max(min, Number(input.value) || min),
        );
        restart();
      });
    };
    number('Row count', 'rows', 1000, 200000);
    number('Updates per second', 'rate', 10, 20000);
    number('Batch wait (ms)', 'wait', 0, 1000);
    demo.toggle('Flashing', settings.flash, (on) => {
      settings.flash = on;
      restart();
    });
    start();
  },
} satisfies Example;

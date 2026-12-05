import {
  cellFlashCss,
  createAsyncTransactions,
  createCellFlasher,
  createFrameMeter,
  createGrid,
  createRowTransactions,
  paintFlashElement,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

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
  controls: [
    {
      name: 'rows',
      label: 'Row count',
      type: 'number',
      default: 100000,
      min: 1000,
      max: 200000,
    },
    {
      name: 'rate',
      label: 'Updates per second',
      type: 'number',
      default: 1000,
      min: 10,
      max: 20000,
    },
    { name: 'flash', label: 'Flashing', type: 'checkbox', default: true },
    {
      name: 'wait',
      label: 'Batch wait (ms)',
      type: 'number',
      default: 50,
      min: 0,
      max: 1000,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const count = Math.max(100, Number(values['rows']));
    const rate = Math.max(1, Number(values['rate']));
    const rowHeight = 24;
    const visibleRows = 12;
    const style = doc.createElement('style');
    style.textContent = cellFlashCss;
    const grid = createGrid<Tick>({
      batching: 'sync',
      development: false,
      rows: Array.from({ length: count }, (_, i) => ({
        id: `t${i}`,
        price: 100,
      })),
      columns: [{ id: 'price', field: 'price' }],
      getRowId: (r) => r.id,
    });
    const prices = new Float64Array(count).fill(100);
    const scroller = make(doc, 'div', '', 'Streaming rows');
    scroller.setAttribute('role', 'region');
    scroller.tabIndex = 0;
    scroller.style.cssText = `height:${visibleRows * rowHeight}px;overflow:auto;position:relative`;
    const spacer = make(doc, 'div');
    spacer.style.height = `${count * rowHeight}px`;
    const windowEl = make(doc, 'div');
    windowEl.style.cssText = 'position:absolute;inset-inline:0;top:0';
    scroller.append(spacer, windowEl);
    let start = 0;
    const cells = new Map<number, HTMLElement>();
    const paintWindow = () => {
      start = Math.min(
        Math.max(0, Math.floor(scroller.scrollTop / rowHeight)),
        count - visibleRows,
      );
      windowEl.style.transform = `translateY(${start * rowHeight}px)`;
      windowEl.textContent = '';
      cells.clear();
      for (let i = start; i < start + visibleRows; i++) {
        const row = make(doc, 'div');
        row.style.cssText = `height:${rowHeight}px;display:flex;gap:1em`;
        const name = make(doc, 'span', `Tick ${i}`);
        const cell = make(doc, 'span', prices[i]!.toFixed(2));
        cell.setAttribute('data-index', String(i));
        row.append(name, cell);
        windowEl.append(row);
        cells.set(i, cell);
      }
    };
    scroller.addEventListener('scroll', paintWindow);
    paintWindow();

    const flasher = createCellFlasher({
      enableCellChangeFlash: values['flash'] === true,
      flashDuration: 200,
      fadeDuration: 400,
      isVisible: (rowId) => {
        const i = grid.getRowIndex(rowId);
        return i >= start && i < start + visibleRows;
      },
      paint: (paint, cell) => {
        const el = cells.get(grid.getRowIndex(cell.rowId));
        if (el) paintFlashElement(el, paint);
      },
    });
    const stream = createAsyncTransactions<Tick>({
      transactions: createRowTransactions(grid, { getRowId: (r) => r.id }),
      getRowId: (r) => r.id,
      asyncTransactionWaitMillis: Number(values['wait']),
      onBatchApplied: (result) => {
        for (const node of result.update) {
          const i = grid.getRowIndex(node.id);
          const old = prices[i] ?? 0;
          prices[i] = node.data.price;
          const el = cells.get(i);
          if (el && el.firstChild)
            el.firstChild.textContent = node.data.price.toFixed(2);
          flasher.cellChanged({
            rowId: node.id,
            columnId: 'price',
            previousValue: old,
            value: node.data.price,
          });
        }
      },
    });
    const meter = createFrameMeter();
    meter.start();
    const panel = make(doc, 'p', '', 'Metrics');
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-live', 'off');
    let seq = 0;
    const perTick = Math.max(1, Math.round(rate / 20));
    const timer = setInterval(() => {
      const update: Tick[] = [];
      for (let k = 0; k < perTick; k++) {
        seq += 1;
        const i = (seq * 7919) % count;
        update.push({ id: `t${i}`, price: 100 + (seq % 50) + k / 100 });
      }
      stream.applyTransactionAsync({ update });
    }, 50);
    const report = setInterval(() => {
      const s = stream.getPerformanceStats();
      const f = meter.getStats();
      panel.textContent = `FPS ${f.fps.toFixed(0)}; worst frame ${f.worstFrameMs.toFixed(0)} ms; batches ${s.batchesApplied}; last batch ${s.lastBatchMs.toFixed(1)} ms; max batch ${s.maxBatchMs.toFixed(1)} ms; rows changed ${s.rowsChanged}; dropped ${s.droppedRows}`;
    }, 500);
    const observer = new MutationObserver(() => {
      if (!target.isConnected) {
        clearInterval(timer);
        clearInterval(report);
        meter.stop();
        stream.dispose();
        flasher.dispose();
        observer.disconnect();
      }
    });
    observer.observe(doc.body, { childList: true, subtree: true });
    target.append(style, scroller, panel);
  },
} satisfies Example;

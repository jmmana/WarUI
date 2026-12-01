import { computeWindow, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { simulatedServer, type Order } from '../../lib/grid-remote-server.js';

const source = `const api = createGrid({
  rows: [],
  columns,
  rowModel: 'remote',
  remoteSource,
  placeholderStyle: 'skeleton',
  placeholderRenderer: ({ index, loadState }) => loadState === 'error' ? 'Retry' : '',
});
const placeholder = api.getPlaceholder(index); // undefined once loaded`;

const VISIBLE = 10;
const BUFFER = 10;
const ROW_HEIGHT = 24;

export default {
  featureId: 'GRID-A04-F03',
  title: 'Loading placeholder rows',
  description:
    'Show fixed-height placeholder rows for indices that are in the scroll range but not loaded yet.',
  expectedBehavior:
    'Unloaded rows render as placeholders with the row height already fixed. When a block resolves, its placeholders are replaced in place with no change in scroll position. Shimmer is disabled when reduced motion is preferred.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'placeholderStyle',
      description: "'skeleton', 'text' or 'none'.",
    },
    {
      kind: 'Option',
      name: 'placeholderRenderer',
      description: 'Receives the row index and loadState and returns text.',
    },
    {
      kind: 'Method',
      name: 'getRemoteRowNode',
      description: "Returns the row's loadState and data.",
    },
    {
      kind: 'Method',
      name: 'getPlaceholder',
      description: 'Describes the placeholder of an unloaded index.',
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
    const style = doc.createElement('select');
    for (const [name, value] of [
      ['skeleton', 'skeleton'],
      ['text', 'text'],
      ['none', 'none'],
    ] as const)
      style.add(new Option(name, value));
    const styleLabel = doc.createElement('label');
    styleLabel.append('Placeholder style ', style);
    const respect = doc.createElement('input');
    respect.type = 'checkbox';
    respect.checked = true;
    const respectLabel = doc.createElement('label');
    respectLabel.append(respect, ' Respect prefers-reduced-motion');
    const latency = doc.createElement('input');
    latency.type = 'range';
    latency.min = '0';
    latency.max = '3000';
    latency.value = '1500';
    const latencyLabel = doc.createElement('label');
    latencyLabel.append('Latency (ms) ', latency);
    const css = doc.createElement('style');
    css.textContent = `
.war-row--loading .war-skeleton { display: inline-block; width: 6rem; height: 0.8rem; background: #8884; border-radius: 4px; }
[data-animated="true"] .war-row--loading .war-skeleton { animation: war-shimmer 1.2s ease-in-out infinite; }
@keyframes war-shimmer { 50% { opacity: 0.4; } }
.war-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }`;
    const gridEl = doc.createElement('div');
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-label', 'Products');

    let grid = createGrid<Order>({ rows: [], columns: [] });
    let top = 0;

    const refresh = () => {
      const reduced =
        respect.checked &&
        typeof matchMedia === 'function' &&
        matchMedia('(prefers-reduced-motion: reduce)').matches;
      gridEl.dataset.animated = String(!reduced);
      const total = grid.getRemoteRowCount();
      const rows: HTMLElement[] = [];
      const last =
        total === undefined ? top + VISIBLE : Math.min(total, top + VISIBLE);
      for (let index = top; index < last; index++) {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.style.height = `${ROW_HEIGHT}px`;
        const placeholder = grid.getPlaceholder(index);
        if (placeholder) {
          row.className = placeholder.className;
          row.setAttribute('aria-busy', 'true');
          for (let c = 0; c < 3; c++) {
            const cell = doc.createElement('span');
            cell.setAttribute('role', 'gridcell');
            if (placeholder.text) cell.textContent = placeholder.text;
            else {
              const bar = doc.createElement('span');
              bar.className = 'war-skeleton';
              bar.setAttribute('aria-hidden', 'true');
              const label = doc.createElement('span');
              label.className = 'war-sr';
              label.textContent = placeholder.label;
              cell.append(bar, label);
            }
            row.append(cell, ' ');
          }
        } else {
          const data = grid.getRemoteRow(index);
          for (const value of data
            ? [String(data.id), data.customer, String(data.total)]
            : []) {
            const cell = doc.createElement('span');
            cell.setAttribute('role', 'gridcell');
            cell.textContent = value;
            row.append(cell, ' ');
          }
        }
        rows.push(row);
      }
      gridEl.replaceChildren(...rows);
    };
    const load = () => {
      const { startIndex, endIndex } = computeWindow(
        top,
        top + VISIBLE - 1,
        BUFFER,
        grid.getRemoteRowCount(),
      );
      if (endIndex > startIndex) grid.requestWindow(startIndex, endIndex);
      refresh();
    };
    const moveTo = (next: number) => {
      const total = grid.getRemoteRowCount();
      const max = total === undefined ? next : Math.max(0, total - VISIBLE);
      top = Math.max(0, Math.min(next, max));
      load();
    };
    const mount = () => {
      grid.dispose();
      const server = simulatedServer(1000, () => Number(latency.value));
      const instance = createGrid<Order>({
        rows: [],
        columns: [
          { id: 'id', field: 'id' },
          { id: 'customer', field: 'customer' },
          { id: 'total', field: 'total' },
        ],
        batching: 'sync',
        rowModel: 'remote',
        remoteSource: { fetchWindow: (request) => server.fetchWindow(request) },
        placeholderStyle: style.value as 'skeleton' | 'text' | 'none',
      });
      grid = instance;
      top = 0;
      instance.on('remoteWindowLoaded', refresh);
      instance.on('remoteWindowFailed', refresh);
      load();
    };
    style.addEventListener('change', mount);
    respect.addEventListener('change', refresh);
    target.append(
      css,
      styleLabel,
      respectLabel,
      latencyLabel,
      action(doc, 'Scroll down 10 rows', () => moveTo(top + 10)),
      action(doc, 'Jump to index 500', () => moveTo(500)),
      gridEl,
    );
    mount();
  },
} satisfies Example;

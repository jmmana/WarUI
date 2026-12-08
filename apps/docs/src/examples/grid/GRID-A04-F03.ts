import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { simulatedServer, type Order } from '../../lib/grid-remote-server.js';
import { mountRemoteDemo } from './_demo/remote-demo.js';

/** An order, or the stand-in row of an index that is not loaded. */
type Row = Order & { readonly pending?: number };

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
    let placeholderStyle: 'skeleton' | 'text' | 'none' = 'skeleton';
    let latency = 1500;
    let respect = true;
    const doc = target.ownerDocument;
    const build = () => {
      const server = simulatedServer(1000, () => latency);
      return createGrid<Row>({
        rows: [],
        columns: [
          { id: 'id', field: 'id', header: 'Id' },
          { id: 'customer', field: 'customer', header: 'Customer', width: 220 },
          { id: 'total', field: 'total', header: 'Total' },
        ],
        batching: 'sync',
        rowModel: 'remote',
        remoteSource: { fetchWindow: (request) => server.fetchWindow(request) },
        placeholderStyle,
      });
    };
    let grid = build();
    const css = doc.createElement('style');
    css.textContent = `
.war-skeleton { display: inline-block; width: 6rem; height: 0.8rem; background: var(--war-color-border); border-radius: 4px; }
[data-animated="true"] .war-skeleton { animation: war-shimmer 1.2s ease-in-out infinite; }
@keyframes war-shimmer { 50% { opacity: 0.4; } }
.war-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`;
    target.append(css);
    const remote = mountRemoteDemo<Row>(target, grid, {
      label: 'Products',
      hideStatus: true,
      buffer: 10,
      placeholder: (index) => ({
        id: 0,
        customer: '',
        total: 0,
        pending: index,
      }),
      renderCell: (host: HTMLElement, row: Row) => {
        if (row.pending === undefined) return false;
        const placeholder = grid.getPlaceholder(row.pending);
        if (!placeholder) return false;
        if (placeholder.text) host.textContent = placeholder.text;
        else {
          const bar = doc.createElement('span');
          bar.className = 'war-skeleton';
          bar.setAttribute('aria-hidden', 'true');
          const label = doc.createElement('span');
          label.className = 'war-sr';
          label.textContent = placeholder.label;
          host.append(bar, label);
        }
        return true;
      },
    });
    const { demo } = remote;
    const animate = () => {
      const reduced =
        respect &&
        typeof matchMedia === 'function' &&
        matchMedia('(prefers-reduced-motion: reduce)').matches;
      demo.view.gridElement.dataset['animated'] = String(!reduced);
    };
    const styles = ['skeleton', 'text', 'none'] as const;
    demo.select(
      'Placeholder style',
      styles.map((s) => [s, s] as const),
      (value) => {
        placeholderStyle = value as typeof placeholderStyle;
        const previous = grid;
        grid = build();
        remote.useGrid(grid);
        previous.dispose();
      },
    );
    demo.toggle('Respect prefers-reduced-motion', respect, (on) => {
      respect = on;
      animate();
    });
    demo.input(
      'Latency (ms)',
      { type: 'range', min: '0', max: '3000', value: String(latency) },
      (value) => {
        latency = Number(value);
      },
    );
    demo.button('Scroll down 10 rows', () =>
      remote.scrollTo(remote.topIndex() + 10),
    );
    demo.button('Jump to index 500', () => remote.scrollTo(500));
    animate();
    remote.load();
    remote.refresh();
  },
} satisfies Example;

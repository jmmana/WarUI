import {
  createGrid,
  createOverlay,
  createOverlayHost,
  type OverlayContext,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Order {
  id: number;
  name: string;
}

const source = `const host = createOverlayHost(container, {
  overlay,
  getDisplayedRowCount: () => api.getRowCount(),
  overlayNoRowsRenderer: (ctx) => emptyState(ctx), // illustration + CTA
  overlayErrorRenderer: (ctx) => errorState(ctx.errorMessage, ctx.retry),
});
host.setRenderers({}); // back to the defaults, immediately`;

export default {
  featureId: 'GRID-A03-F07',
  title: 'Custom overlay renderers',
  description:
    'Replace the empty, no-match, loading and error overlays with your own content. The grid wraps it in a live region and falls back to the default if a renderer throws.',
  expectedBehavior:
    'Each preview state renders custom content with the right context. The Add sample rows button inside the empty overlay adds rows and the overlay then disappears.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'overlayNoRowsRenderer',
      description: 'Renderer for the empty state.',
    },
    {
      kind: 'Option',
      name: 'overlayLoadingRenderer',
      description: 'Renderer for the loading state.',
    },
    {
      kind: 'Option',
      name: 'overlayErrorRenderer',
      description: 'Renderer for the error state.',
    },
    {
      kind: 'Option',
      name: 'overlayRendererParams',
      description: 'Extra data passed as context.params.',
    },
    {
      kind: 'Type',
      name: 'OverlayContext',
      description:
        'type, error, errorMessage, retry, displayedRowCount, filterActive, params.',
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
    const api = createGrid<Order>({
      batching: 'sync',
      rows: [],
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 90 },
        { id: 'name', field: 'name', header: 'Name', width: 260 },
      ],
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid: api,
      label: 'Orders',
      selection: 'none',
      height: 260,
    });
    const state = demo.select(
      'Preview state',
      ['auto', 'noRows', 'noMatch', 'loading', 'error'].map(
        (name) => [name, name] as const,
      ),
      () => sync(),
    );
    demo.toggle('Use custom renderers', true, (on) => {
      overlayHost.setRenderers(on ? renderers : {});
    });
    const host = demo.box('Overlay preview');
    const count = demo.output('Row count', '', 'Rows');

    const real = createOverlay(api, { loadingDelayMs: 0 });
    const preview = {
      ...real,
      getOverlay: () =>
        state.value === 'auto'
          ? real.getOverlay()
          : (state.value as ReturnType<typeof real.getOverlay>),
      getOverlayText: () =>
        state.value === 'error' ? 'Failed to load rows' : real.getOverlayText(),
    };
    const box = (title: string, ctx: OverlayContext) => {
      const el = doc.createElement('div');
      el.setAttribute('data-custom-overlay', ctx.type);
      const text = doc.createElement('p');
      text.textContent = title;
      el.append(text);
      return el;
    };
    const renderers = {
      overlayNoRowsRenderer: (ctx: OverlayContext) => {
        const el = box('No orders yet', ctx);
        const add = doc.createElement('button');
        add.type = 'button';
        add.className = 'wgd-btn';
        add.textContent = 'Add sample rows';
        add.addEventListener('click', () => {
          state.value = 'auto';
          api.setRows([
            { id: 1, name: 'Sample order 1' },
            { id: 2, name: 'Sample order 2' },
          ]);
        });
        el.append(add);
        return el;
      },
      overlayNoMatchRenderer: (ctx: OverlayContext) =>
        box('Nothing matches your filter', ctx),
      overlayLoadingRenderer: (ctx: OverlayContext) =>
        box('Fetching orders…', ctx),
      overlayErrorRenderer: (ctx: OverlayContext) =>
        box(`Custom error: ${ctx.errorMessage}`, ctx),
    };
    const overlayHost = createOverlayHost(host, {
      overlay: preview,
      getDisplayedRowCount: () => api.getRowCount(),
      getError: () => ({ error: undefined, message: 'Failed to load rows' }),
      ...renderers,
    });
    const sync = () => {
      count.value = `${api.getRowCount()} rows`;
      overlayHost.refresh();
    };
    api.subscribe((s) => s.version, sync);
    sync();
  },
} satisfies Example;

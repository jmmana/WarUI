import { createGrid, createOverlay } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const overlay = createOverlay(api, {
  loading: false,
  overlayLoadingText: 'Loading…',
  loadingOverlayMode: 'dim', // or 'replace'
  loadingDelayMs: 150,
  onOverlayChanged: ({ type }) => render(type),
});
overlay.setLoading(true);
gridElement.setAttribute('aria-busy', String(overlay.isBusy()));`;

export default {
  featureId: 'GRID-A03-F04',
  title: 'Loading overlay',
  description:
    'A loading overlay shows a spinner and message while data is fetched, either replacing the rows or dimming them.',
  expectedBehavior:
    "Turning loading on shows a spinner with the message. In 'replace' mode the rows are hidden. In 'dim' mode the rows stay visible but are inert. Turning loading off restores normal interaction.",
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'loading',
      description: 'Initial loading flag.',
    },
    {
      kind: 'Option',
      name: 'overlayLoadingText',
      description: 'Message shown while loading.',
    },
    {
      kind: 'Option',
      name: 'loadingOverlayMode',
      description: "'replace' hides rows, 'dim' keeps them inert.",
    },
    {
      kind: 'Method',
      name: 'setLoading',
      description: 'Imperative loading flag with flicker suppression.',
    },
    {
      kind: 'Callback',
      name: 'onOverlayChanged',
      description: "Reports 'loading' when the overlay type changes.",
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
    type Row = { id: number; name: string };
    const api = createGrid<Row>({
      batching: 'sync',
      rows: Array.from({ length: 500 }, (_, i) => ({
        id: i + 1,
        name: `Row ${i + 1}`,
      })),
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 90 },
        { id: 'name', field: 'name', header: 'Name', width: 260 },
      ],
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    let blockedText = '';
    const demo = mountGridDemo(target, {
      grid: api,
      label: 'Products',
      height: 280,
      editable: ['name'],
      onEditBlocked: () => {
        const reason = overlay.notifyEditBlocked();
        if (reason) blocked.value = reason;
        blockedText = reason ?? '';
      },
    });
    const status = demo.output('Loading overlay', '', 'Loading state');
    const blocked = demo.output('Edit notice', '', 'Edit notice');
    const draw = () => {
      const loading = overlay.getOverlay() === 'loading';
      status.value = loading ? overlay.getOverlayText() : '';
      demo.view.setBusy(
        loading ? overlay.getLoadingOverlayMode() : 'off',
        overlay.getOverlayText(),
      );
      if (!loading) {
        blocked.value = '';
        blockedText = '';
      }
    };
    const overlay = createOverlay(api, {
      overlayLoadingText: 'Loading data…',
      loadingOverlayMode: 'replace',
      onOverlayChanged: () => draw(),
    });
    const loadingBox = demo.toggle('Loading', false, (on) =>
      overlay.setLoading(on),
    );
    demo.select(
      'Loading overlay mode',
      [
        ['replace', 'replace'],
        ['dim', 'dim'],
      ],
      (value) => {
        overlay.setLoadingOverlayMode(value === 'dim' ? 'dim' : 'replace');
        draw();
      },
    );
    const message = demo.input(
      'Loading message',
      { type: 'text', value: 'Loading data…' },
      (text) => {
        overlay.setOverlayLoadingText(text);
        draw();
      },
    );
    message.value = 'Loading data…';
    demo.button('Simulate 2-second fetch', () => {
      loadingBox.checked = true;
      overlay.setLoading(true);
      setTimeout(() => {
        loadingBox.checked = false;
        overlay.setLoading(false);
      }, 2000);
    });
    void blockedText;
    draw();
  },
} satisfies Example;

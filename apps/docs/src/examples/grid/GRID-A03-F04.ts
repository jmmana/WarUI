import { createGrid, createOverlay } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    type Row = { id: number; name: string };
    const api = createGrid<Row>({
      batching: 'sync',
      rows: Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        name: `Row ${i + 1}`,
      })),
      columns: [{ id: 'name', field: 'name' }],
      getRowId: (row) => row.id,
    });
    const toggle = doc.createElement('input');
    toggle.type = 'checkbox';
    const toggleLabel = doc.createElement('label');
    toggleLabel.append(toggle, ' Loading');
    const mode = doc.createElement('select');
    for (const v of ['replace', 'dim']) mode.add(new Option(v, v));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Loading overlay mode ', mode);
    const message = doc.createElement('input');
    message.type = 'text';
    message.value = 'Loading data…';
    const messageLabel = doc.createElement('label');
    messageLabel.append('Loading message ', message);
    const fetchButton = doc.createElement('button');
    fetchButton.type = 'button';
    fetchButton.textContent = 'Simulate 2-second fetch';
    const status = doc.createElement('div');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Loading overlay');
    status.setAttribute('aria-live', 'polite');
    const spinner = doc.createElement('span');
    spinner.setAttribute('aria-hidden', 'true');
    spinner.hidden = true;
    spinner.style.display = 'inline-block';
    const reduced = !!globalThis.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    spinner.dataset.animated = String(!reduced);
    spinner.textContent = reduced ? '…' : '◌';
    if (!reduced)
      spinner.animate?.(
        [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
        {
          duration: 1000,
          iterations: Infinity,
        },
      );
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Products');
    grid.style.cssText = 'height:160px;overflow:auto;border:1px solid #8886';
    const body = doc.createElement('div');
    for (const row of api.getVisibleRows()) {
      const r = doc.createElement('div');
      r.setAttribute('role', 'row');
      const c = doc.createElement('div');
      c.setAttribute('role', 'gridcell');
      c.textContent = row.name;
      r.append(c);
      body.append(r);
    }
    grid.append(body);
    const blocked = doc.createElement('p');
    blocked.setAttribute('role', 'status');
    blocked.setAttribute('aria-label', 'Edit notice');

    const overlay = createOverlay(api, {
      overlayLoadingText: message.value,
      loadingOverlayMode: 'replace',
      onOverlayChanged: () => draw(),
    });
    function draw() {
      const loading = overlay.getOverlay() === 'loading';
      status.replaceChildren(
        ...(loading ? [spinner, ' ', overlay.getOverlayText()] : []),
      );
      spinner.hidden = !loading;
      grid.setAttribute('aria-busy', String(overlay.isBusy()));
      body.hidden = loading && overlay.getLoadingOverlayMode() === 'replace';
      body.inert = overlay.isInert();
      body.style.opacity = overlay.isInert() ? '0.5' : '1';
      if (!loading) blocked.textContent = '';
    }
    toggle.addEventListener('change', () => overlay.setLoading(toggle.checked));
    mode.addEventListener('change', () => {
      overlay.setLoadingOverlayMode(mode.value === 'dim' ? 'dim' : 'replace');
      draw();
    });
    message.addEventListener('input', () => {
      overlay.setOverlayLoadingText(message.value);
      draw();
    });
    grid.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== 'F2') return;
      const reason = overlay.notifyEditBlocked();
      if (reason) blocked.textContent = reason;
    });
    fetchButton.addEventListener('click', () => {
      toggle.checked = true;
      overlay.setLoading(true);
      setTimeout(() => {
        toggle.checked = false;
        overlay.setLoading(false);
      }, 2000);
    });
    target.append(
      toggleLabel,
      modeLabel,
      messageLabel,
      fetchButton,
      status,
      blocked,
      grid,
    );
    draw();
  },
} satisfies Example;

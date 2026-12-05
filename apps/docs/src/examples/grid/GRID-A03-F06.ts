import {
  createErrorOverlay,
  createGrid,
  createRowDataLoader,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Report {
  id: number;
  name: string;
}

const source = `const loader = createRowDataLoader(api, { rowDataLoader });
const errors = createErrorOverlay({
  loader,
  errorOverlayMode: 'replace',
  getErrorMessage: () => 'The report could not be loaded.',
});
errors.mount(container); // role=alert + Retry button
errors.retryLoad(); // same loader, fresh AbortSignal`;

export default {
  featureId: 'GRID-A03-F06',
  title: 'Error overlay with retry',
  description:
    'A failed load shows a mapped message with a Retry button instead of an empty grid. Banner mode keeps the last good rows visible.',
  expectedBehavior:
    'At 100% failure the error overlay shows the mapped message and a Retry button. Retry calls the loader again. In banner mode the previous rows stay visible with a dismissible banner.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'errorOverlayMode',
      description: "'replace' or 'banner'.",
    },
    {
      kind: 'Option',
      name: 'overlayErrorText',
      description: 'Default message.',
    },
    {
      kind: 'Option',
      name: 'getErrorMessage',
      description: 'Maps any error to display text.',
    },
    {
      kind: 'Method',
      name: 'retryLoad()',
      description: 'Calls the loader again, once at a time.',
    },
    {
      kind: 'Method',
      name: 'showErrorOverlay(error)',
      description: 'Shows the overlay manually.',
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
    const rate = doc.createElement('input');
    rate.type = 'range';
    rate.min = '0';
    rate.max = '100';
    rate.value = '100';
    const rateLabel = doc.createElement('label');
    rateLabel.append('Failure rate (%) ', rate);
    const mode = doc.createElement('select');
    mode.add(new Option('replace', 'replace'));
    mode.add(new Option('banner', 'banner'));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Error overlay mode ', mode);
    const reload = doc.createElement('button');
    reload.type = 'button';
    reload.textContent = 'Reload data';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Load status');
    const overlayHost = doc.createElement('div');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Reports');
    let attempts = 0;
    const api = createGrid<Report>({
      batching: 'sync',
      rows: [],
      columns: [
        { id: 'id', field: 'id' },
        { id: 'name', field: 'name' },
      ],
      getRowId: (row) => row.id,
    });
    const draw = () => {
      table.hidden = !errors.getState().rowsVisible;
      table.replaceChildren(
        ...api.getVisibleRows().map((row) => {
          const tr = doc.createElement('tr');
          for (const text of [String(row.id), row.name]) {
            const td = doc.createElement('td');
            td.textContent = text;
            tr.append(td);
          }
          return tr;
        }),
      );
    };
    const loader = createRowDataLoader<Report>(api, {
      rowDataLoader: () => {
        attempts += 1;
        const n = attempts;
        return new Promise<Report[]>((resolve, reject) =>
          setTimeout(() => {
            if (
              Number(rate.value) >= 100 ||
              Math.random() * 100 < Number(rate.value)
            )
              reject(new Error('socket hang up at fetch (internal stack)'));
            else
              resolve(
                Array.from({ length: 3 }, (_, i) => ({
                  id: i + 1,
                  name: `Report ${n}.${i + 1}`,
                })),
              );
          }, 20),
        );
      },
      onRowDataLoaded: ({ rowCount }) => {
        status.textContent = `Loaded ${rowCount} rows`;
        draw();
      },
      onRowDataLoadError: () => {
        status.textContent = 'Load failed';
      },
    });
    const errors = createErrorOverlay({
      loader,
      getErrorMessage: () => 'The report could not be loaded.',
    });
    errors.subscribe(draw);
    errors.mount(overlayHost);
    mode.addEventListener('change', () =>
      errors.setMode(mode.value as 'replace' | 'banner'),
    );
    reload.addEventListener('click', () => loader.reload());
    target.append(rateLabel, modeLabel, reload, status, overlayHost, table);
  },
} satisfies Example;

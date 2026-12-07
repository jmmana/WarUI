import {
  createErrorOverlay,
  createGrid,
  createRowDataLoader,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    let attempts = 0;
    const api = createGrid<Report>({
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
      label: 'Reports',
      selection: 'none',
      height: 260,
    });
    const rate = demo.input(
      'Failure rate (%)',
      { type: 'range', min: '0', max: '100', value: '100' },
      () => undefined,
    );
    demo.select(
      'Error overlay mode',
      [
        ['replace', 'replace'],
        ['banner', 'banner'],
      ],
      (value) => errors.setMode(value as 'replace' | 'banner'),
    );
    demo.button('Reload data', () => loader.reload());
    const status = demo.output('Load status', '', 'Load status');
    const overlayHost = demo.box('Load error');
    const draw = () => {
      demo.view.setBusy(errors.getState().rowsVisible ? 'off' : 'replace');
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
        status.value = `Loaded ${rowCount} rows`;
        draw();
      },
      onRowDataLoadError: () => {
        status.value = 'Load failed';
      },
    });
    const errors = createErrorOverlay({
      loader,
      getErrorMessage: () => 'The report could not be loaded.',
    });
    errors.subscribe(draw);
    errors.mount(overlayHost);
  },
} satisfies Example;

import { dataviewExample } from '../../lib/data-view-example.js';
import { createSelect, createToggle, getEmployees, setTable } from '../../lib/data-view-state-demo.js';

const TOTAL = 500_000;

export default dataviewExample({
  id: 'DATA-A12-F21',
  title: 'Large and Remote Export with Progress and Cancellation',
  expected:
    'The bar advances with the row count and the time left, and the list stays usable. Cancel stops at once and no file is made. CSV is built part by part.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    setTable(element, getEmployees(20));
    const size = createSelect(element, 'Chunk size', ['5000', '20000', '50000']);
    const format = createSelect(element, 'Format', ['csv', 'json']);
    const worker = createToggle(element, 'Use worker (CSV)', true);
    const bar = doc.createElement('progress');
    bar.max = 100;
    bar.value = 0;
    bar.setAttribute('aria-label', 'Export progress');
    element.before(bar);
    element.addEventListener('war-export-progress', (event) => {
      const { done, total, remainingMs } = (event as CustomEvent<{ done: number; total: number; remainingMs: number }>).detail;
      bar.value = (done / total) * 100;
      log(`${done.toLocaleString()} of ${total.toLocaleString()} rows, ${Math.ceil(remainingMs / 1000)} s left`);
    });
    const source = {
      total: TOTAL,
      fetchForExport: ({ start, end }: { start: number; end: number }) =>
        new Promise<Record<string, unknown>[]>((resolve) =>
          setTimeout(() => resolve(Array.from({ length: end - start }, (_, at) => ({ ...getEmployees(1)[0]!, id: start + at }))), 100),
        ),
    };
    let running: AbortController | undefined;
    button('Start export', () => {
      running?.abort();
      running = new AbortController();
      bar.value = 0;
      void element
        .exportDataAsync({
          format: format.value,
          chunkSize: Number(size.value),
          source,
          signal: running.signal,
          useWorker: worker.checked,
          download: true,
          fileName: 'audit',
        })
        .then((result) => log(`${result?.fileName}: ${result?.rowCount.toLocaleString()} rows`))
        .catch((error: Error) => log(error.message));
    });
    button('Cancel', () => running?.abort());
  },
});

import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F26',
  title: 'Large-dataset export with worker, progress and cancel',
  description:
    'startExport() serialises in chunks or a worker, with progress events and cancelExport().',
  expectedBehavior:
    'Progress advances, the UI stays smooth, and Cancel stops the export.',
  code: '  exportOptions: { useWorker: true, chunkSize: 5000 }, // chart.startExport(); chart.cancelExport(id)',
  props: {
    data: Array.from({ length: 500 }, (_, i) => ({
      month: `Row ${i + 1}`,
      sales: (i * 13) % 100,
    })),
    exportOptions: { useWorker: true, chunkSize: 5000 },
    setup(
      chart: HTMLElement & {
        startExport: () => { exportId: string; result: Promise<Blob> };
        cancelExport: (id: string) => boolean;
      },
      target: HTMLElement,
    ) {
      const doc = target.ownerDocument;
      const bar = doc.createElement('progress');
      const start = doc.createElement('button');
      const stop = doc.createElement('button');
      start.textContent = 'Export CSV';
      stop.textContent = 'Cancel';
      let id = '';
      chart.addEventListener('war-export-progress', (event) => {
        const { loaded, total } = (
          event as CustomEvent<{ loaded: number; total: number }>
        ).detail;
        bar.max = total;
        bar.value = loaded;
      });
      start.addEventListener('click', () => {
        const run = chart.startExport();
        id = run.exportId;
        run.result.catch(() => undefined);
      });
      stop.addEventListener('click', () => chart.cancelExport(id));
      target.append(start, stop, bar);
    },
  },
});

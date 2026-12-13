import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F21',
  title: 'Large and Remote Export with Progress and Cancellation',
  expected:
    'exportDataAsync reads rows in chunks, fires export-progress and stops on abort with export-cancelled. A remote source supplies rows through fetchForExport.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.rowColumns = [
      { field: 'id', header: 'ID' },
      { field: 'name', header: 'Name' },
    ];
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    const controller = new AbortController();
    element.addEventListener('war-export-progress', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    element.addEventListener('war-export-cancelled', () => log('cancelled'));
    button(
      'Export in chunks',
      () =>
        void element
          .exportDataAsync({ chunkSize: 3, signal: controller.signal })
          .catch(() => undefined),
    );
    button('Cancel', () => controller.abort());
  },
});

import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F08',
  title: 'Clipboard Copy of Selected Items',
  expected:
    'Ctrl or Cmd+C copies the selected rows as tab-separated text and an HTML table. before-copy can cancel, copied reports the count.',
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
    element.selectedKeys = [1, 2, 3];
    element.stateOptions = { clipboard: { includeHeaders: true } };
    element.addEventListener('war-copied', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Copy selection', () => void element.copySelection());
  },
});

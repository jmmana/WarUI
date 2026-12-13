import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A11-F20',
  title: 'Print and export-friendly styling',
  expected:
    'print() applies the print theme, keeps rows whole across pages and shows a truncation notice past printRowLimit. war-before-print and war-after-print fire.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.theme = { printRowLimit: 10 };
    element.data = Array.from({ length: 25 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.addEventListener('war-before-print', () => log('before print'));
    element.addEventListener('war-after-print', () => log('after print'));
    button('Print', () => element.print());
  },
});

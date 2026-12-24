import { dataviewExample } from '../../lib/data-view-example.js';
import { createField, createPreview, createToggle, setTable } from '../../lib/data-view-state-demo.js';

const LABELS: Record<string, string> = { open: 'Open', done: 'Done' };

export default dataviewExample({
  id: 'DATA-A12-F07',
  title: 'Export Column Mapping and Value Formatters',
  expected:
    'The preview follows each control: the status as a readable word, another header for the price, the avatar left out. exportValue is told the format. A value that throws leaves its cell empty and is reported.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, [
      { id: 1, avatar: 'AB', status: 'open', price: 1200 },
      { id: 2, avatar: 'CD', status: 'done', price: 80 },
    ]);
    element.stateOptions = {};
    const readable = createToggle(element, 'Use exportValue for status', true);
    const header = element.ownerDocument.createElement('input');
    header.value = 'Price (USD)';
    createField(element, 'Price header', header);
    const hideAvatar = createToggle(element, 'Exclude the avatar', true);
    const preview = createPreview(element, 'Export text');
    element.addEventListener('war-export-warning', (event) => log(JSON.stringify((event as CustomEvent).detail)));
    const run = (format: 'csv' | 'json') => {
      element.rowColumns = [
        { field: 'id', header: 'ID' },
        { field: 'avatar', header: 'Avatar', exportable: !hideAvatar.checked },
        {
          field: 'status',
          header: 'Status',
          ...(readable.checked
            ? { exportValue: (row, context) => (context.format === 'json' ? row.status : LABELS[String(row.status)]) }
            : {}),
        },
        { field: 'price', header: 'Price', exportHeader: header.value },
      ];
      preview.textContent = element.exportData({ format, jsonOptions: { space: 2 } })?.content ?? '';
    };
    button('Preview CSV', () => run('csv'));
    button('Preview JSON', () => run('json'));
  },
});

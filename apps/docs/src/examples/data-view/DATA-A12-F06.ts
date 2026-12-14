import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F06',
  title: 'Export Scope: View, Selection or Full Dataset',
  expected:
    'scope picks page, view, selection or all rows. columns picks visible, all or a list. getExportRowCount reports the count first.',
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
    element.selectedKeys = [1, 2];
    button('Count selection', () =>
      log(String(element.getExportRowCount({ scope: 'selection' }))),
    );
    button('Export selection', () =>
      log(
        element.exportData({ scope: 'selection', columns: ['name'] })
          ?.content ?? '',
      ),
    );
  },
});

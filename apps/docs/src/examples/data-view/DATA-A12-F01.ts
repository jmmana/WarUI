import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F01',
  title: 'View State Snapshot: getState and setState',
  expected:
    'getState returns a JSON snapshot of layout, sort, filters, grouping, page, selection and scroll. setState restores it and fires state-restored. Unsupported versions are ignored.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.data = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    let saved = element.getState();
    button('Sort desc + select', () => {
      element.setSort({ field: 'name', direction: 'desc' });
      element.selectedKeys = [3];
    });
    button('Save', () => {
      saved = element.getState();
      log(JSON.stringify(saved));
    });
    button('Restore', () =>
      log(`restored: ${element.setState(saved).join(',')}`),
    );
  },
});

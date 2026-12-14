import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F16',
  title: 'Named Saved Views',
  expected:
    'saveView stores the current layout, sort, filters, grouping and page under a name. applyView restores it, listViews lists views and views-change fires.',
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
    element.stateOptions = { savedViews: { key: 'demo-views' } };
    element.addEventListener('war-views-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.views)),
    );
    button('Save sorted view', () => {
      element.setSort({ field: 'name', direction: 'desc' });
      element.saveView('Sorted');
    });
    button('Apply first view', () => {
      const first = element.listViews()[0];
      if (first) element.applyView(first.id);
    });
  },
});

import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F13',
  title: 'Anchor-Based Scroll and Selection Restoration',
  expected:
    'The scroll slice stores the anchor row, its offset and the focused item. restoreOptions picks the anchor or pixel strategy and whether focus returns.',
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
    button('Capture', () =>
      log(JSON.stringify(element.getState({ include: ['scroll'] }).scroll)),
    );
    button('Restore with focus', () =>
      element.setState(element.getState({ include: ['scroll'] }), {
        include: ['scroll'],
        restoreOptions: { restoreFocus: true },
      }),
    );
  },
});

import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A11-F07',
  title: 'Selected state appearance',
  expected:
    'Selected rows show the selection fill, a hover blend and a dimmed inactive style once focus leaves the view. data-selected mirrors aria-selected.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element) {
    element.keyField = 'id';
    element.selection = 'multiple';
    element.theme = { hoverMode: 'row' };
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
  },
});

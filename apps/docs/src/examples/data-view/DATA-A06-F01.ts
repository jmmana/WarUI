import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F01',
  title: 'Numbered pager',
  expected:
    'Clicking a page number replaces the rows with that page. The active page has aria-current, and First and Previous are disabled on page 1.',
  controls: [
    choice('visible', 'Visible pages', '7', ['5', '7', '9']),
    choice('position', 'Position', 'bottom', ['top', 'bottom', 'both']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = {
      pageSize: 25,
      maxVisiblePages: Number(values.visible),
      position: values.position as 'top' | 'bottom' | 'both',
    };
    element.data = Array.from({ length: 1250 }, (_, id) => ({
      id,
      name: `Order ${id + 1}`,
    }));
  },
});

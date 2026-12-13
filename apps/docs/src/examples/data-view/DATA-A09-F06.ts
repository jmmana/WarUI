import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F06',
  title: 'Home, End and Ctrl+Home, Ctrl+End jumps',
  expected:
    'In grids Home and End stay within the row and Ctrl+Home or Ctrl+End reach the dataset ends. In lists Home and End reach the ends. Disabled ends are skipped.',
  controls: [choice('layout', 'layout', 'grid', ['list', 'grid'])],
  attributes: (values) => [['layout', values.layout ?? 'grid']],
  setup(element, _values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = { label: 'Products' };
    element.addEventListener('war-active-item-change', (event) =>
      log(`active ${String((event as CustomEvent).detail.key)}`),
    );
    element.data = Array.from({ length: 200 }, (_, id) => ({
      id,
      name: `Product ${id + 1}`,
      disabled: id === 199,
    }));
  },
});

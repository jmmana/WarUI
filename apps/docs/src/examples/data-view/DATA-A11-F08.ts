import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F08',
  title: 'Disabled appearance',
  expected:
    'Every fifth row is disabled: dimmed, no hover, not-allowed cursor, aria-disabled set and selection blocked. Content stays readable and scrolling works.',
  controls: [choice('whole', 'disabled', 'off', ['off', 'on'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.keyField = 'id';
    element.selection = 'multiple';
    element.theme = {
      hoverMode: 'row',
      disabled: values.whole === 'on',
      isRowDisabled: (_item, key) => Number(key) % 5 === 4,
    };
    element.data = Array.from({ length: 15 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
  },
});

import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F04',
  title: 'Shift range selection with anchor semantics',
  expected:
    'Shift click selects the range from the anchor and a second Shift click resizes it from the same anchor.',
  controls: [
    choice('behavior', 'Plain click', 'replace', ['replace', 'toggle']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      selectionBehavior: values.behavior as 'replace' | 'toggle',
    };
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      name: `Row ${id + 1}`,
    }));
  },
});

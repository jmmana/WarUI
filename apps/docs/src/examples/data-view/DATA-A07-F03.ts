import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F03',
  title: 'Multiple selection with Ctrl/Cmd toggle',
  expected:
    'Ctrl or Cmd click toggles items and a plain click replaces the selection.',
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

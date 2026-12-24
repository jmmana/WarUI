import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F04',
  title: 'Shift range selection with anchor semantics',
  expected:
    'Shift click selects the range from the anchor and a second Shift click resizes it from the same anchor.',
  controls: [
    choice('layout', 'Layout', 'list', ['list', 'grid']),
    choice('rangeOrder', 'Range order', 'visual', ['visual', 'data']),
  ],
  attributes: (values) => [['layout', String(values.layout)]],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      rangeOrder: values.rangeOrder as 'visual' | 'data',
    };
    element.addEventListener('war-selection-change', () =>
      log(
        `anchor ${String(element.anchorKey)}, ${element.selectedKeys.length} selected`,
      ),
    );
    element.data = Array.from({ length: 100 }, (_, id) => ({
      id,
      name: `Row ${id + 1}`,
    }));
  },
});

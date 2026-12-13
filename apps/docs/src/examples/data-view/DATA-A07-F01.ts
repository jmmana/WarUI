import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F01',
  title: 'Selection mode switcher',
  expected:
    'The mode decides how clicks select. Switching from multiple to single keeps only the latest key and fires one change event.',
  controls: [
    choice('mode', 'Selection mode', 'multiple', [
      'none',
      'single',
      'multiple',
      'checkbox',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = values.mode as
      'none' | 'single' | 'multiple' | 'checkbox';
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
    element.addEventListener('war-selection-change', (event) => {
      element.dataset.selected = JSON.stringify(
        (event as CustomEvent<{ keys: unknown[] }>).detail.keys,
      );
    });
  },
});

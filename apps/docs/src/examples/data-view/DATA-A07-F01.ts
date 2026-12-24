import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F01',
  title: 'Selection mode switcher',
  expected:
    'The mode decides how clicks select. Switching from multiple to single keeps only the latest key and fires one change event.',
  controls: [
    choice('mode', 'Selection mode', 'single', [
      'none',
      'single',
      'multiple',
      'checkbox',
    ]),
    choice('layout', 'Layout', 'list', ['list', 'grid']),
  ],
  attributes: (values) => [['layout', String(values.layout)]],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = values.mode as
      'none' | 'single' | 'multiple' | 'checkbox';
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
    // The panel under the list: selectedKeys as JSON, in the same frame.
    log('[]');
    element.addEventListener('war-selection-change', () =>
      log(JSON.stringify(element.selectedKeys)),
    );
  },
});

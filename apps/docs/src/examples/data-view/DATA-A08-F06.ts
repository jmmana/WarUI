import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F06',
  title: 'Dirty-state tracking and indicators',
  expected:
    'Edited items show a modified marker; dirty-change fires with dirty and count only when the state changes; reverting a value clears it.',
  controls: [
    choice('beforeUnloadGuard', 'Leave-page guard', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.editing = {
      editableFields: ['name'],
      beforeUnloadGuard: values.beforeUnloadGuard === 'on',
    };
    element.addEventListener('war-dirty-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
    button('Show changes', () => log(JSON.stringify(element.getChanges())));
  },
});

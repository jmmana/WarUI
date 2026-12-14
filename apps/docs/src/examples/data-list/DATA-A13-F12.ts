import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { normalizeEvent } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F12',
  title: 'Normalized events and naming',
  expected:
    'Every framework gets its own event name with an identical payload.',
  controls: [
    choice('framework', 'Framework', 'react', [
      'element',
      'react',
      'vue',
      'angular',
      'svelte',
      'solid',
    ]),
    check('before', 'Cancelable before-event', false),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(20);
    list.selectionMode = 'multiple';
    button('Emit selectionChange', () => {
      const event = normalizeEvent(
        values.framework as 'react',
        'selectionChange',
        { value: [1], previousValue: [] },
        !!values.before,
      );
      if (values.before) event.preventDefault();
      log(
        `${event.name} ${JSON.stringify({ value: event.value, reason: event.reason, source: event.source, vetoed: event.defaultPrevented })}`,
      );
    });
  },
});

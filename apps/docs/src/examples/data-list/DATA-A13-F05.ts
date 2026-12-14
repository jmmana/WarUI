import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createTwoWayBinding } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F05',
  title: 'Vue v-model two-way binding',
  expected:
    'External ref edits update the list and list changes update the refs without loops.',
  controls: [check('external', 'Write from outside', false)],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(100);
    list.selectionMode = 'multiple';
    const binding = createTwoWayBinding<string>('', (a, b) => a === b);
    binding.onUpdate((v) => log(`update:selection ${v}`));
    button('List selects 3', () => log(String(binding.setFromList('3'))));
    button('Ref writes 3', () =>
      log(`needs list update: ${binding.setExternal('3')}`),
    );
    if (values.external) log(`needs list update: ${binding.setExternal('7')}`);
  },
});

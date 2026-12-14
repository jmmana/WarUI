import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { getByPath } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F03',
  title: 'Type-safe key and field accessors',
  expected:
    'Field paths are checked against the item type, including nested paths.',
  controls: [choice('field', 'Sort field', 'name', ['name', 'group'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    button('Read path', () =>
      log(String(getByPath({ id: 1, user: { name: 'Ada' } }, 'user.name'))),
    );
    list.sortFields = [
      { field: String(values.field) },
    ] as typeof list.sortFields;
  },
});

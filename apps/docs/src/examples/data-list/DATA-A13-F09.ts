import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { changedKeys } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F09',
  title: 'Solid fine-grained signals',
  expected: 'Updating one item changes only that row key.',
  controls: [check('store', 'Use store for items', false)],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const before = rows(1000);
    list.items = before;
    button('Edit item 5', () => {
      const after = before.map((r) =>
        r.id === 5 ? { ...r, name: 'Edited' } : r,
      );
      log(`changed keys: ${JSON.stringify(changedKeys(before, after))}`);
      list.items = after;
    });
  },
});

import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { defineDataListConfig, resolveKey } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F01',
  title: 'Generic item typing with inference',
  expected:
    'The item type is inferred from the data and flows into keys and templates.',
  controls: [check('typo', 'Show a typed key', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const config = defineDataListConfig({ data: rows(5), itemKey: 'id' });
    button('Resolve first key', () =>
      log(`key=${String(resolveKey(config, config.data[0]!))}`),
    );
  },
});

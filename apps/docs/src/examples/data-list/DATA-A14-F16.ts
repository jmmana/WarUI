import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { encodeListPlayground, decodeListPlayground } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F16',
  title: 'Live config playground with shareable state',
  expected:
    'Non-default values become a URL query that restores the same state.',
  controls: [check('dense', 'Dense', false)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const schema = {
      dense: { type: 'boolean', default: false },
      count: { type: 'number', default: 10 },
    } as const;
    const query = encodeListPlayground(
      { dense: !!values.dense, count: 10 },
      schema,
    );
    log(`?${query}`);
    button('Decode', () =>
      log(JSON.stringify(decodeListPlayground(query, schema))),
    );
  },
});

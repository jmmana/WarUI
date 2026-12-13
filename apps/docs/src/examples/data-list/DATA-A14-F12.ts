import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { testSelector } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F12',
  title: 'End-to-end selector contract',
  expected:
    'Selectors target items by key and state without depending on markup.',
  controls: [check('state', 'Include state', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    button('Selector for key 3', () =>
      log(
        testSelector({ key: 3, state: values.state ? 'selected' : undefined }),
      ),
    );
  },
});

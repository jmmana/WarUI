import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { themeCss } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F18',
  title: 'Theming across Shadow DOM and adapters',
  expected:
    'Token changes affect every adapter the same way and unstyled mode keeps focus outlines.',
  controls: [check('unstyled', 'Unstyled', false)],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(10);
    log(themeCss({ '--war-list-gap': '0.5rem' }, !!values.unstyled));
    button('Log parts', () => log('item, item-selected, empty'));
  },
});

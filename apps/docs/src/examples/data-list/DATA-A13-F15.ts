import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { renderListToString } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F15',
  title: 'SSR rendering and hydration',
  expected:
    'Server markup already contains the items and ARIA roles; a mismatch is reported.',
  controls: [
    check('mismatch', 'Deliberate mismatch', false),
    check('select', 'Selectable', true),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const items = rows(10);
    const html = renderListToString(items, {
      selectable: !!values.select,
      idPrefix: 'ssr',
    });
    log(html.slice(0, 120));
    list.items = values.mismatch ? items.slice(1) : items;
    button('Compare', () =>
      log(`server items=${items.length} client items=${list.items.length}`),
    );
  },
});

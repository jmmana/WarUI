import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { filterApi } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F04',
  title: 'Interactive API reference with stability tiers',
  expected:
    'Tiers filter the reference and each entry shows its since version.',
  controls: [
    choice('tier', 'Tier', 'stable', [
      'stable',
      'beta',
      'experimental',
      'deprecated',
    ]),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    button('Show tier', () =>
      log(JSON.stringify(filterApi([values.tier as 'stable']))),
    );
  },
});

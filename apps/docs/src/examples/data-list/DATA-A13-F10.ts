import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { WAR_DATA_LIST_TEMPLATE_SYNTAX, itemContext } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F10',
  title: 'Idiomatic item templates across frameworks',
  expected: 'Every framework template receives the same context fields.',
  controls: [
    choice('framework', 'Framework', 'react', [
      'element',
      'react',
      'vue',
      'angular',
      'svelte',
      'solid',
    ]),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const items = rows(6);
    list.items = items;
    const framework =
      values.framework as keyof typeof WAR_DATA_LIST_TEMPLATE_SYNTAX;
    log(WAR_DATA_LIST_TEMPLATE_SYNTAX[framework]);
    log(JSON.stringify(itemContext(items[0]!, 0, [1], 0, (r) => r.id)));
    button('Empty state', () => {
      list.items = [];
    });
  },
});

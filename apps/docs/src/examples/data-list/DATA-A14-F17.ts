import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { generateSource } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F17',
  title: 'Source view synced to configuration',
  expected:
    'The generated source changes with the binding tab and the options.',
  controls: [
    choice('binding', 'Binding', 'react', [
      'html',
      'react',
      'vue',
      'angular',
      'svelte',
      'solid',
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
    log(
      generateSource(values.binding as 'react', {
        selectionMode: 'multiple',
        virtualize: true,
      }),
    );
  },
});

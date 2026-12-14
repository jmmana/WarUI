import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createComputed, createSignal } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F07',
  title: 'Angular signal inputs and model()',
  expected:
    'A computed total follows the selection synchronously and an effect logs each change once.',
  controls: [check('effect', 'Effect logger', true)],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    const selection = createSignal<number[]>([]);
    const total = createComputed([selection], () =>
      selection().reduce((sum, id) => sum + id * 10, 0),
    );
    if (values.effect) total.subscribe((v) => log(`effect: total=${v}`));
    button('Set selection [1,2]', () => selection.set([1, 2]));
  },
});

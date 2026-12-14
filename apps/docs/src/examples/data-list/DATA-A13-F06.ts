import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { bananaBinding, createSignal } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F06',
  title: 'Angular banana-box binding',
  expected:
    'The [(selection)] shorthand maps to an input plus a selectionChange output.',
  controls: [
    choice('strategy', 'Change detection', 'OnPush', ['Default', 'OnPush']),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(60);
    const selection = createSignal<readonly unknown[]>([]);
    selection.subscribe((v) =>
      log(`[(selection)] ${JSON.stringify(v)} via ${values.strategy}`),
    );
    log(JSON.stringify(bananaBinding('selection')));
    button('Select 2', () => selection.set([2]));
  },
});

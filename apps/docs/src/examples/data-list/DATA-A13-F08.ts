import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import {
  createControllable,
  createComputed,
  createSignal,
} from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F08',
  title: 'Svelte bindings and runes',
  expected:
    'Bindable values stay in sync and derived summaries update immediately.',
  controls: [choice('mode', 'Mode', 'runes', ['runes', 'store'])],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(80);
    const selection = createSignal<number[]>([]);
    const summary = createComputed(
      [selection],
      () => `${selection().length} selected`,
    );
    summary.subscribe((v) => log(`${values.mode}: ${v}`));
    const bound = createControllable({
      defaultValue: [] as number[],
      onChange: (v) => selection.set(v),
    });
    button('Select 1', () => bound.set([1]));
    button('Clear', () => bound.set([]));
  },
});

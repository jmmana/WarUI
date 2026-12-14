import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createStoreBinding } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F17',
  title: 'State store integration recipes',
  expected:
    'Every interaction dispatches an action and undo and redo restore the list state.',
  controls: [choice('store', 'Store', 'reducer', ['reducer', 'signals'])],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(20);
    list.selectionMode = 'multiple';
    const store = createStoreBinding<number[]>(
      [],
      (s, a) => (a.type === 'select' ? [...s, Number(a.payload)] : s),
      (s) => {
        log(`state ${JSON.stringify(s)} (reason=store)`);
      },
    );
    button('Dispatch select', () =>
      store.dispatch({ type: 'select', payload: store.getState().length + 1 }),
    );
    button('Undo', () => store.undo());
    button('Redo', () => store.redo());
  },
});

import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataViewStore } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F06',
  title: 'Svelte Adapter',
  expected:
    'createDataViewStore follows the Svelte store contract: subscribe, set and update with no dependency.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    const store = createDataViewStore(0);
    store.subscribe((value) => log('store = ' + value));
    button('Increment', () => store.update((n) => n + 1));
    void element;
  },
});

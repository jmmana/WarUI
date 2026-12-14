import { dataviewExample } from '../../lib/data-view-example.js';
import { createWarDataView } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F07',
  title: 'Solid Adapter',
  expected:
    'createWarDataView returns a getter, a setter and a subscription, updating only on change.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    const [get, set, subscribe] = createWarDataView(0);
    subscribe((value) => log('signal = ' + value));
    button('Increment', () => set((n) => n + 1));
    void get;
    void element;
  },
});

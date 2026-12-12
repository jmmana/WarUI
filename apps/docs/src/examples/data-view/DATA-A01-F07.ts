import { dataviewExample } from '../../lib/data-view-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F07',
  title: 'Immutable updates',
  expected:
    'Only changed item references render again. In-place mutations remain visually unchanged and produce a development hint.',
  controls: [],
  setup(element, values, log, button) {
    element.keyField = 'id';

    element.updateMode = 'immutable';
    element.data = products(100);
    element.onRowsRendered = () =>
      log(JSON.stringify([...element.rowRenderCount]));
    button('Replace one item immutably', () => {
      element.data = element.items.map((item, index) =>
        index ? item : { ...item, name: 'Replaced product' },
      );
    });
    button('Mutate in place (anti-pattern)', () => {
      element.items[0]!.name = 'Hidden mutation';
      element.data = [...element.items];
    });
    button('Replace array with identical objects', () => {
      element.data = [...element.items];
    });
  },
});

import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F02',
  title: 'Key-field identity',
  expected:
    'Selection and focus follow order IDs after shuffling. Index fallback keeps selection on positions.',
  controls: [check('keys', 'Use orderId identity', true)],
  setup(element, values, log, button) {
    element.keyField = 'id';

    element.keyField = values.keys ? 'orderId' : '';
    element.data = products(20).map((item) => ({ ...item, orderId: item.id }));
    element.selectedKeys = values.keys ? [2, 4] : [1, 3];
    element.onDuplicateKey = (key) =>
      log(`Duplicate key: ${key}; first occurrence wins`);
    button('Focus first order', () =>
      element.shadowRoot?.querySelector<HTMLElement>('[tabindex]')?.focus(),
    );
    button('Shuffle data', () => {
      element.data = [...element.items.slice(1), element.items[0]!];
    });
    button('Inject duplicate', () => {
      element.data = [...element.items, element.items[0]!];
    });
    const input = document.createElement('input');
    input.setAttribute('aria-label', 'Look up order ID');
    input.addEventListener('input', () => {
      const key = Number(input.value);
      const item = element.getItemByKey(key);
      element.selectedKeys = item ? [key] : [];
      log(item ? JSON.stringify(item) : 'No matching order');
    });
    element.after(input);
    log(
      values.keys
        ? 'Selection follows orderId.'
        : 'Index fallback: selection stays on positions.',
    );
  },
});

import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { html } from 'lit';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F04',
  title: 'Empty state handling',
  expected:
    'No data and no matching results have distinct messages. Clear filter restores the rows.',
  controls: [
    check('populated', 'Populated dataset'),
    check('custom', 'Custom templates', true),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';

    element.columns = [{ field: 'name', label: 'Product' }];
    if (values.custom) {
      element.emptyTemplate = () => html`No products yet`;
      element.noResultsTemplate = () =>
        html`No matching products
          <button
            @click=${() => {
              element.filter = undefined;
            }}
          >
            Clear filter
          </button>`;
    }
    element.data = products(values.populated ? 10 : 0);
    const input = document.createElement('input');
    input.setAttribute('aria-label', 'Filter products');
    input.addEventListener('input', () => {
      element.filter = (item) => String(item.name).includes(input.value);
    });
    element.after(input);
    element.onLoadStateChange = () =>
      log(`${element.loadState}: ${element.emptyReason}`);
    log(`${element.loadState}: ${element.emptyReason}`);
  },
});

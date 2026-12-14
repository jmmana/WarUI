import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F01',
  title: 'Default and custom item template',
  expected:
    'The built-in template shows title, subtitle and description; switching to the custom template adds a price badge without changing the data.',
  controls: [
    choice('template', 'Template', 'built-in', ['built-in', 'custom']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.keyField = 'id';
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      title: `Product ${id + 1}`,
      subtitle: 'In stock',
      description: 'A short description of the product.',
      price: 5 + id,
    }));
    if (values.template === 'custom')
      element.itemTemplate = (item, index) =>
        html`<strong>${index}. ${String(item.title)}</strong>
          <mark>$${String(item.price)}</mark>`;
  },
});

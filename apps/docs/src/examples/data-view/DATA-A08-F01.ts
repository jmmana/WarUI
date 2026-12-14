import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F01',
  title: 'Inline field editing',
  expected:
    'Clicking a row opens an editor on its first editable field; Enter or blur commits and logs the old and new value, Escape restores the original.',
  controls: [
    choice('editable', 'Editable', 'on', ['on', 'off']),
    choice('priceEditor', 'Price editor', 'number', ['text', 'number']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name', subtitle: 'category' };
    element.keyField = 'id';
    element.editing = {
      editable: values.editable === 'on',
      editableFields: ['name', 'price'],
      editorType: { price: values.priceEditor as 'text' | 'number' },
      fieldLabels: { name: 'Product name', price: 'Price' },
    };
    element.addEventListener('war-edit-commit', (event) => {
      const detail = (event as CustomEvent).detail as {
        field: string;
        oldValue: unknown;
        newValue: unknown;
      };
      log(
        `${detail.field}: ${String(detail.oldValue)} -> ${String(detail.newValue)}`,
      );
    });
    element.addEventListener('war-edit-cancel', () => log('edit cancelled'));
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      name: `Product ${id + 1}`,
      price: 10 + id,
      category: id % 2 ? 'Tools' : 'Toys',
      inStock: id % 3 !== 0,
    }));
  },
});

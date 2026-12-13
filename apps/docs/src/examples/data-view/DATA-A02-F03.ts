import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F03',
  title: 'Compact and dense list modes',
  expected:
    'Compact shows two slots per row and dense shows one, with tighter spacing, so more items fit on screen.',
  controls: [choice('mode', 'Mode', 'compact', ['list', 'compact', 'dense'])],
  attributes: (values) => [['layout', String(values.mode)]],
  setup(element) {
    element.keyField = 'id';
    element.compactSlots = ['name', 'price'];
    element.denseSlots = ['name'];
    element.itemTemplate = (item) =>
      `${String(item.name)} · ${String(item.price)} · in stock` as never;
    element.data = products(20);
  },
});

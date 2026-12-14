import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F13',
  title: 'Scroll-to-item by key, including unloaded items',
  expected:
    'The view resolves the key, loads the window around the item, scrolls to it and announces its position.',
  controls: [choice('key', 'Key', '4512', ['10', '4512', '9000'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = { enabled: true, itemSize: 40 };
    const make = (start: number, length: number) =>
      Array.from({ length }, (_, i) => ({
        id: start + i,
        name: `Message ${start + i}`,
      }));
    element.data = make(0, 30);
    element.paging = {
      mode: 'infinite',
      totalCount: 10000,
      resolveKey: async (key) => ({ index: Number(key) }),
      loadWindow: async ({ index, limit }) =>
        make(Math.max(0, index - limit / 2), limit),
    };
    queueMicrotask(() => {
      void element.scrollToItemKey(Number(values.key));
    });
  },
});

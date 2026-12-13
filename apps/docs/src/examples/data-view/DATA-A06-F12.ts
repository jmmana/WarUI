import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F12',
  title: 'Scroll-to-index API with alignment',
  expected:
    'The target row lands at the requested alignment and the returned promise resolves once the scroll settles.',
  controls: [
    choice('align', 'Align', 'center', ['start', 'center', 'end', 'auto']),
    choice('behavior', 'Behavior', 'instant', ['instant', 'smooth']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = {
      enabled: true,
      itemSize: 'dynamic',
      estimatedItemSize: 48,
    };
    element.data = Array.from({ length: 200000 }, (_, id) => ({
      id,
      name: `Line ${id + 1}`,
    }));
    queueMicrotask(() => {
      void element.scrollToIndex(187431, {
        align: values.align as 'start' | 'center' | 'end' | 'auto',
        behavior: values.behavior as 'instant' | 'smooth',
        focus: false,
      });
    });
  },
});

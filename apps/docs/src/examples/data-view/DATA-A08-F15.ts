import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F15',
  title: 'Auto-scroll while dragging',
  expected:
    'Holding the pointer in the edge band scrolls the view, faster nearer the edge. Leaving the band or dropping stops it, and the drop indicator keeps tracking.',
  controls: [
    choice('autoScroll', 'autoScroll', 'on', ['on', 'off']),
    choice('edge', 'Edge size px', '40', ['20', '40', '100']),
    choice('speed', 'Max speed px per frame', '20', ['8', '20', '40']),
    choice('container', 'Scroll container', 'view', ['view', 'page']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.style.setProperty('display', 'block');
    element.style.setProperty('block-size', '400px');
    element.style.setProperty('overflow', 'auto');
    element.reorderable = true;
    element.reorderOptions = {
      dragHandle: 'item',
      autoScroll: values.autoScroll !== 'off',
      autoScrollEdgeSize: Number(values.edge),
      autoScrollMaxSpeed: Number(values.speed),
      autoScrollContainer: values.container as 'view',
    };
    element.data = Array.from({ length: 500 }, (_, id) => ({
      id,
      name: `Row ${id + 1}`,
    }));
  },
});

import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F05',
  title: 'Horizontal strip layout',
  expected:
    'Items scroll sideways with optional snapping; prev/next buttons scroll one page and disable at either end.',
  controls: [
    choice('snap', 'Snap', 'start', ['none', 'start', 'center']),
    check('controls', 'Show prev/next buttons', true),
  ],
  attributes: (values) => [
    ['layout', 'strip'],
    ['snap', String(values.snap ?? 'start')],
    ...(values.controls === false
      ? []
      : ([['show-strip-controls', true]] as const)),
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.snap = (values.snap ?? 'start') as 'none' | 'start' | 'center';
    element.showStripControls = values.controls !== false;
    element.stripItemWidth = 180;
    element.data = products(20);
  },
});

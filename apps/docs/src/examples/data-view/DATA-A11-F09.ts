import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F09',
  title: 'Skeleton loaders',
  expected:
    'Skeleton rows mirror the column widths while loading, then data replaces them with no width jump. Shimmer stops under reduced motion. Skeletons are aria-hidden.',
  controls: [
    choice('appearance', 'loadingAppearance', 'skeleton', [
      'skeleton',
      'overlay',
      'none',
    ]),
    choice('shimmer', 'shimmer', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.theme = {
      loadingAppearance: values.appearance as 'skeleton',
      skeletonShimmer: values.shimmer === 'on',
    };
    let finish: (rows: unknown[]) => void = () => {};
    element.data = (() =>
      new Promise((resolve) => (finish = resolve))) as never;
    button('Load data', () => {
      finish(Array.from({ length: 5 }, (_, id) => ({ id, name: `Row ${id}` })));
      log('loaded');
    });
  },
});

import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F07',
  title: 'Loading skeleton template',
  expected:
    'Skeletons appear after the loading delay and are replaced by real items. Animation stops under reduced motion.',
  controls: [
    choice('animation', 'Animation', 'pulse', ['pulse', 'wave', 'none']),
    choice('count', 'Skeleton count', 'auto', ['auto', '3', '12']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['skeleton-animation', String(values.animation ?? 'pulse')],
    ['loading-delay', '200'],
  ],
  setup(element, values) {
    element.skeletonCount =
      values.count === '3' ? 3 : values.count === '12' ? 12 : 'auto';
    element.skeletonTemplate = () => html`<div>Loading item</div>`;
    element.data = () =>
      new Promise((resolve) =>
        setTimeout(
          () =>
            resolve(
              Array.from({ length: 8 }, (_, id) => ({
                id,
                title: `Item ${id + 1}`,
              })),
            ),
          2000,
        ),
      );
  },
});

import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F16',
  'Idle-time search index preparation',
  'prepare-index idle warms the index when the browser is idle and emits war-indexready.',
  [['prepare-index', 'idle'], ['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 30000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Prepare now',
        (f) => {
          let fired = 0;
          f.addEventListener('war-indexready', () => fired++);
          f.prepareSearchIndex();
          return { fired };
        },
      ],
    ],
  },
);

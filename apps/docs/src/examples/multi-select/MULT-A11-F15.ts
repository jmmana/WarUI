import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F15',
  'Select all and clear at scale',
  'bulkSelectAll selects every enabled option in one batched change.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(4, '0')}`,
      );
      f.virtualScroll = true;
      f.displayMode = 'count';
    },
    actions: [
      [
        'Select all',
        (f) => ({ changed: f.bulkSelectAll(), count: f.value.length }),
      ],
    ],
  },
);

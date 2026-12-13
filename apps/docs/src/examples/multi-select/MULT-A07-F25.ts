import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F25',
  'High-volume bulk performance and batching',
  'Selecting 100k options runs as one batched change.',
  [],
  {
    setup: (f) => {
      f.virtualScroll = true;
      f.maxTagCount = 20;
      f.options = Array.from({ length: 100000 }, (_, i) => `Item ${i}`);
    },
    actions: [
      [
        'Select all',
        (f) => ({ changed: f.bulkSelectAll(), count: f.value.length }),
      ],
    ],
  },
);

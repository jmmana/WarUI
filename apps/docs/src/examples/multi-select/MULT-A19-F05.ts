import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F05',
  'Before-change cancellation',
  'The beforeChange guard can refuse a change before it commits.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
      f.value = ['Apple'];
      f.beforeChange = (c) => c.value.length >= 1;
    },
    actions: [
      [
        'Clear',
        (f) => {
          f.clear();
          return { value: f.value };
        },
      ],
    ],
  },
);

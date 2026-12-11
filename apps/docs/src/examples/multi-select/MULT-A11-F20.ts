import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F20',
  'Range selection across virtualized options',
  'selectRange and Shift+Click select a contiguous range by index.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(4, '0')}`,
      );
      f.virtualScroll = true;
      f.show();
    },
    actions: [
      [
        'Select 10-20',
        (f) => ({ changed: f.selectRange(10, 20), count: f.value.length }),
      ],
    ],
  },
);

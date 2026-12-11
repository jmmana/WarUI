import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F09',
  'Summarized trigger for huge selections',
  'maxTagCount limits chips; the rest collapse into a +N summary.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(4, '0')}`,
      );
      f.virtualScroll = true;
      f.maxTagCount = 3;
      f.value = [
        'Item 0001',
        'Item 0002',
        'Item 0003',
        'Item 0004',
        'Item 0005',
      ];
    },
    actions: [['Read value', (f) => ({ count: f.value.length })]],
  },
);

import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F26',
  'RTL-Ready Styling with Logical Properties',
  'Logical CSS properties mirror chips and input in a right-to-left context (dir="rtl").',
  [['dir', 'rtl']],
  {
    options: ['مصر', 'السعودية', 'المغرب', 'الأردن', 'عُمان'],
    setup: (f) => {
      f.value = ['مصر', 'المغرب'];
    },
  },
);

import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F22',
  'Chip overflow summary with bulk remove',
  'A +n more summary together with the clear button removes the hidden chips in one click.',
  [
    ['max-tag-count', '2'],
    ['clearable', true],
  ],
  {
    setup: (f) => {
      f.value = [
        'Austria',
        'Brazil',
        'Canada',
        'Colombia',
        'Germany',
        'Japan',
        'Mexico',
        'Portugal',
      ];
    },
  },
);

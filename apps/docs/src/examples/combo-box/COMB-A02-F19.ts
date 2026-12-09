import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A02-F19',
  'Filter reset and persistence rules',
  'keep-filter reopens the list with the last typed filter; without it the full list returns.',
  [
    ['keep-filter', true],
    ['blur-behavior', 'keep'],
  ],
  {
    actions: [
      [
        'Toggle keep-filter',
        (box) => {
          box.keepFilter = !box.keepFilter;
          return { keepFilter: box.keepFilter };
        },
      ],
    ],
  },
);

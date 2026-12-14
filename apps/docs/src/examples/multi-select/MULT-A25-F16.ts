import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F16',
  'RTL and localization test coverage',
  'pseudo-localized text and rtl expose clipping and mirrored layout.',
  [['dir', 'rtl']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
      f.noResultsText = f.pseudo('No results');
    },
    actions: [
      ['Pseudo text', (f) => ({ text: f.pseudo('Select all') })],
      [
        'LTR',
        (f) => {
          f.dir = 'ltr';
        },
      ],
    ],
  },
);

import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F25',
  'Localization injection per adapter',
  'locale selects the messages and direction for every adapter.',
  [['locale', 'de']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Arabic',
        (f) => {
          f.locale = 'ar';
        },
      ],
      [
        'German',
        (f) => {
          f.locale = 'de';
        },
      ],
    ],
  },
);

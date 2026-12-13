import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F15',
  'Localization and RTL',
  'locale and dir switch messages and layout; accents are folded in search.',
  [['locale', 'de']],
  {
    setup: (f) => {
      f.options = ['Zürich', 'München', 'Köln'];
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

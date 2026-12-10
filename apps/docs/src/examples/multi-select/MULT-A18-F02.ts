import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsI18n } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F02',
  'Locale selection and runtime switching',
  'The locale attribute switches the built-in texts; type a missing word to see the no-results text.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Spanish',
        (f) => {
          f.locale = 'es';
          return f.noResultsText;
        },
      ],
      [
        'English',
        (f) => {
          f.locale = 'en';
          return f.noResultsText;
        },
      ],
    ],
  },
);

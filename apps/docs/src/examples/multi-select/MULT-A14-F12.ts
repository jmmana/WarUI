import {
  warMultiSelectExample,
  typeText,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F12',
  'Localized and pluralized announcement templates',
  'Result counts and the overflow label use Intl.PluralRules per locale, and keyAnnouncements overrides them.',
  [['locale', 'es']],
  {
    setup: (f) => {
      f.options = ['Ana', 'Beto', 'Carlos', 'Diana'];
      f.show();
    },
    actions: [
      ['Type "ana"', (f) => typeText(f, 'ana')],
      ['Type "a"', (f) => typeText(f, 'a')],
    ],
  },
);

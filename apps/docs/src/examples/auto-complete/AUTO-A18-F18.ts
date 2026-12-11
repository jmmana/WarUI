import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F18',
  'Intl formatting of option metadata',
  'Templates format currency and dates with the locale formatters.',
  [['locale', 'en']],
  {
    setup: (f) => {
      f.options = [
        { n: 'Coffee', p: 3.5 },
        { n: 'Tea', p: 2 },
      ];
      f.textField = 'n';
      f.optionTemplate = (c) =>
        `${c.label} - ${new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' }).format((c.item as { p: number }).p)}`;
    },
  },
);

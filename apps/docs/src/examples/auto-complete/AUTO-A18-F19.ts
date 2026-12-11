import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F19',
  'Localized group headers with Intl.DisplayNames',
  'Group codes (DE, JP) show as localized region names.',
  [
    ['group-by', 'code'],
    ['display-names-type', 'region'],
    ['locale', 'es'],
  ],
  {
    setup: (f) => {
      f.options = [
        { n: 'Berlin', code: 'DE' },
        { n: 'Tokyo', code: 'JP' },
        { n: 'Munich', code: 'DE' },
      ];
      f.textField = 'n';
    },
  },
);

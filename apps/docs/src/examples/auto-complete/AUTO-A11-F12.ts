import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F12',
  'Localized and Customizable Announcement Templates',
  'spokenMessages.results speaks Spanish with Intl number formatting.',
  [['locale', 'es']],
  {
    setup: (f) => {
      f.options = countries;
      f.spokenMessages = {
        noResults: 'Sin resultados',
        results: (n, l) =>
          `${new Intl.NumberFormat(l).format(n)} resultados disponibles`,
      };
    },
  },
);

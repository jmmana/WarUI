import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F20',
  'Screen-reader announcements for async states',
  'The live region announces loading and counts; messages are localised.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(200);
      f.announcements = {
        messages: {
          loading: 'Buscando',
          empty: 'Sin resultados',
          error: 'Error',
          results: (n) => `${n} resultados`,
        },
      };
    },
  },
);

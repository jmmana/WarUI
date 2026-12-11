import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries, remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F14',
  'Spinner Delay and Custom Indicator',
  'loading-delay waits before the spinner shows; loadingTemplate customises the list row.',
  [
    ['debounce', '0'],
    ['loading-delay', '300'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.dataSource = remoteCountries(1200);
      f.loadingTemplate = () => 'Fetching countries...';
    },
  },
);

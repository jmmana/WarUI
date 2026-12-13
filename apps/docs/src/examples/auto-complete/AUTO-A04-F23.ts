import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F23',
  'Offline awareness with cached fallback',
  'isOffline is driven by a toggle; cached queries are served with an offline notice.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataset.off = '';
      f.cache = true;
      f.isOffline = () => f.dataset.off === '1';
      f.dataSource = remoteCountries(100);
    },
    actions: [
      [
        'Go offline',
        (f) => {
          f.dataset.off = '1';
          return 'offline';
        },
      ],
      [
        'Go online',
        (f) => {
          f.dataset.off = '';
          return 'online';
        },
      ],
    ],
  },
);

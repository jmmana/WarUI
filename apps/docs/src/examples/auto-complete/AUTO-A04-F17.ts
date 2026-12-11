import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F17',
  'Prefix-cache local refinement',
  'local-refinement narrows complete results locally when the query grows.',
  [
    ['debounce', '0'],
    ['local-refinement', true],
  ],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.dataSource = remoteCountries(150, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
    },
    actions: [['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })]],
  },
);

import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A10-F04',
  'Server-side filtering',
  'The source receives the typed text and returns only the matches.',
  [['debounce', '200']],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(300);
    },
  },
);

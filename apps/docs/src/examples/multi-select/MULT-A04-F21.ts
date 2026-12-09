import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F21',
  'Remote/async filtering',
  'The source does the filtering: it receives the typed text and returns the matches.',
  [],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(300);
    },
  },
);

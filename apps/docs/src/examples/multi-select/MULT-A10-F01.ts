import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A10-F01',
  'Async load function',
  'The options come from an async function that returns a promise.',
  [],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(400);
    },
  },
);

import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F17',
  'Async options with loading, error and cancellation',
  'The options come from an async function (400 ms here); the list shows a loading row meanwhile.',
  [],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(400);
    },
  },
);

import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A10-F19',
  'Preloading selected values not in current page',
  'Selected values that are not in the loaded options keep their chip.',
  [],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(300);
      f.value = ['Atlantis', 'Japan'];
    },
  },
);

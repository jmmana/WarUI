import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A01-F24',
  'Selection Persistence Across Option Reloads',
  'The selection survives a reload of the options: the chip stays when its option disappears.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
    actions: [
      [
        'Swap to Nordic',
        (f) => {
          f.options = ['Denmark', 'Finland', 'Norway'];
          return { value: f.value };
        },
      ],
      [
        'Swap back',
        (f) => {
          f.options = countries;
          return { value: f.value };
        },
      ],
    ],
  },
);

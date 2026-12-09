import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A14-F01',
  'Combobox role, state and popup wiring',
  'The input is a combobox with a multiselectable listbox; the button lists the ARIA attributes in use.',
  [],
  {
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      ['Inspect ARIA', (f) => ariaSnapshot(f)],
    ],
  },
);

import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A14-F03',
  'Labelling, descriptions, required and error association',
  'The label becomes the accessible name; required adds aria-required.',
  [
    ['label', 'Countries visited'],
    ['required', true],
  ],
  { actions: [['Inspect ARIA', (f) => ariaSnapshot(f)]] },
);

import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A14-F10',
  'Live-region announcement of selection count',
  'A polite live region announces result counts; type a letter and read it.',
  [],
  {
    actions: [
      ['Read live region', (f) => ({ status: ariaSnapshot(f).status })],
    ],
  },
);

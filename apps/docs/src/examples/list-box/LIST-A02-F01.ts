import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F01',
  'Single selection',
  'One option is selected; allow-deselect lets a second click clear it.',
  {
    attributes: [
      ['label', 'Single'],
      ['value', 'banana'],
      ['allow-deselect', true],
    ],
  },
);

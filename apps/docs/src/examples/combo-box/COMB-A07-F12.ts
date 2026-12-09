import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F12',
  'Required and Invalid States with Error Messages',
  'Leave the required field empty: it becomes invalid and shows an error message.',
  [
    ['required', true],
    ['show-label', true],
  ],
);

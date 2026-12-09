import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F13',
  'Paste to create multiple tags',
  'Paste "red, green; blue" to create several tags at once.',
  [
    ['multiple', true],
    ['creatable', true],
    ['delimiters', ',;'],
    ['label', 'Tags'],
  ],
  { options: [] },
);

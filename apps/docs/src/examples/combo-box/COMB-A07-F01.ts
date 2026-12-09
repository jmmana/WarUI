import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F01',
  'Accessible Name, Label and Description Wiring',
  'A visible label names the field and the helper text is its accessible description.',
  [
    ['show-label', true],
    ['helper-text', 'Where you pay taxes.'],
  ],
);

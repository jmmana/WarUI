import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F07',
  'Restrict to list or accept free text',
  'With allow-custom, type any name that is not in the list and leave the field to keep it.',
  [['allow-custom', true]],
);

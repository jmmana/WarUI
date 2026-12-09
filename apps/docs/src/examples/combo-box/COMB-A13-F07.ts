import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A13-F07',
  'Web Component <war-combobox> with Form Association',
  'The custom element takes part in a native form.',
  [
    ['name', 'country'],
    ['required', true],
  ],
  { form: true },
);

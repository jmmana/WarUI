import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F19',
  'Long label truncation with tooltip',
  'Long labels are cut with an ellipsis and keep the full text in a tooltip.',
  [['multiple', true]],
  {
    options: [
      'The United Kingdom of Great Britain and Northern Ireland',
      'Peru',
    ],
    setup: (box) => {
      box.values = ['The United Kingdom of Great Britain and Northern Ireland'];
    },
  },
);

import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F12',
  'Custom and Localized Error Messages',
  'Validation messages are replaced with Spanish ones.',
  [
    ['multiple', true],
    ['required', true],
    ['min-selected', '2'],
    ['validate-on', 'change'],
    ['label', 'País'],
  ],
  {
    setup: (box) => {
      box.messages = {
        required: 'Este campo es obligatorio.',
        min: 'Elige al menos {count}.',
      };
    },
  },
);

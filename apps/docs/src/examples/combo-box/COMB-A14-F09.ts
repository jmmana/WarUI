import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A14-F09',
  'Live Event Log and State Inspector',
  'The live log shows each event, and the inspector reads the current state.',
  [],
  {
    actions: [
      [
        'Inspect',
        (box) => ({
          value: box.value,
          text: box.inputValue,
          dirty: box.dirty,
          touched: box.touched,
          valid: box.validationMessage === '',
        }),
      ],
    ],
  },
);

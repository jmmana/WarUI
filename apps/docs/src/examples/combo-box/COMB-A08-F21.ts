import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F21',
  'Submit-Time Validation Summary and Focus-First-Invalid',
  'Submitting an incomplete form lists the failing field and moves focus to it.',
  [
    ['required', true],
    ['name', 'country'],
  ],
  {
    form: true,
    actions: [
      [
        'Validate all',
        (box) => {
          if (box.checkValidity()) return 'All fields are valid';
          box.focus();
          return { invalid: box.label, message: box.validationMessage };
        },
      ],
    ],
  },
);

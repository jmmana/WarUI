import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F11',
  'Error Display Timing Strategies',
  'Show errors on change, on blur or only on submit.',
  [
    ['required', true],
    ['validate-on', 'submit'],
  ],
  {
    form: true,
    actions: ['change', 'blur', 'submit'].map(
      (mode) =>
        [
          mode,
          (box) => {
            box.validateOn = mode as 'blur';
            return { validateOn: mode };
          },
        ] as const,
    ),
  },
);

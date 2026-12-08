import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A04-F02',
  'Custom validators',
  'A custom validator reports an error.',
  [
    ['label', 'Even number'],
    ['value', '3'],
  ],
  (field) => {
    Object.assign(field, {
      validators: [
        (value: number | null) =>
          value !== null && value % 2 ? 'Enter an even number.' : null,
      ],
    });
  },
);

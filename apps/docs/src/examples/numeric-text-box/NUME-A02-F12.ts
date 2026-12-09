import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A02-F12',
  'Custom parse and format functions',
  'Custom functions parse and format the text.',
  [
    ['label', 'Hex value'],
    ['value', '255'],
  ],
  (field) => {
    Object.assign(field, {
      parser: (text: string) => {
        const n = parseInt(text, 16);
        return Number.isNaN(n) ? null : n;
      },
      formatter: (value: number) => value.toString(16).toUpperCase(),
    });
  },
);

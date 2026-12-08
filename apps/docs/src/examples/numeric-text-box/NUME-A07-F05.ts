import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A07-F05',
  'Data as text alternative',
  'The value is read with a custom text alternative.',
  {
    fields: [
      [
        ['label', 'Volume'],
        ['min', '0'],
        ['max', '10'],
        ['value', '7'],
        ['text-alternative', '{value} of 10'],
      ],
    ],
    readout: (f) =>
      `aria-valuetext: ${f[0]!.shadowRoot?.querySelector('input')?.getAttribute('aria-valuetext')}`,
  },
);

import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A01-F10',
  'Acceleration on held buttons',
  'Hold a spinner button to repeat and speed up.',
  [
    ['label', 'Hold the buttons'],
    ['show-spinners', true],
    ['repeat', true],
    ['acceleration', '2'],
    ['value', '0'],
  ],
);

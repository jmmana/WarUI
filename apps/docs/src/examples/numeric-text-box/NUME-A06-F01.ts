import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A06-F01',
  'Sizes and variants',
  'The field comes in sm, md and lg sizes.',
  {
    fields: [
      [
        ['label', 'Small'],
        ['size', 'sm'],
        ['value', '5'],
      ],
      [
        ['label', 'Medium'],
        ['size', 'md'],
        ['value', '5'],
      ],
      [
        ['label', 'Large'],
        ['size', 'lg'],
        ['value', '5'],
      ],
    ],
  },
);

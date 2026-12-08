import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A11-F08',
  'Empty, loading and invalid states',
  'Empty text, a loading ring and an invalid state.',
  {
    fields: [
      [
        ['label', 'Empty'],
        ['empty-content', 'No value yet'],
      ],
      [
        ['label', 'Loading'],
        ['loading', true],
        ['value', '3'],
      ],
      [
        ['label', 'Invalid'],
        ['error', 'Value rejected.'],
        ['value', '3'],
      ],
    ],
  },
);

import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F03',
  'Helper text via aria-describedby',
  'The helper text is linked to the input so a screen reader reads it.',
  {
    attributes: [['helper-text', 'Use the name on your ID.']],
  },
);

import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F16',
  'Mask completion state and validation integration',
  'An incomplete mask is invalid; completing it clears the error.',
  {
    attributes: [
      ['mask', '99-99'],
      ['default-value', '12'],
      ['required', true],
    ],
  },
);

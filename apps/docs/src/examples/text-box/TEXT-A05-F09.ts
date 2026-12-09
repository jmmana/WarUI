import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F09',
  'Character filtering by allowed set',
  'Only digits survive, whether typed or pasted.',
  {
    attributes: [['allowed-chars', '[0-9]']],
  },
);

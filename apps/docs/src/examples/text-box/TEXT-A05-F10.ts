import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F10',
  'Regex filtering: per-character and whole-value',
  'Letters, digits and dashes are kept; everything else is dropped as typed.',
  {
    attributes: [['allowed-chars', '[A-Za-z0-9-]']],
  },
);

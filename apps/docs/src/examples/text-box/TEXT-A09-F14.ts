import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F14',
  'Minimum target size',
  'Every action is at least 24 by 24 CSS pixels.',
  {
    attributes: [
      ['clearable', true],
      ['copyable', true],
      ['default-value', 'Targets'],
      ['size', 'xs'],
    ],
  },
);

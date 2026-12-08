import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F14',
  'Counter visibility threshold',
  'The counter appears once 80% of the limit is used.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '10'],
      ['counter-threshold', '0.8'],
    ],
  },
);

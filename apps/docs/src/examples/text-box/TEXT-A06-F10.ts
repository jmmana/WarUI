import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F10',
  'Custom counter formatter',
  'The counter reads as a sentence.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '10'],
    ],
    properties: () => ({
      counterFormatter: (used: number, max?: number) =>
        used + ' of ' + max + ' used',
    }),
  },
);

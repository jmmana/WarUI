import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F06',
  'Password reveal toggle',
  'The eye button switches between hidden and visible text and reports its pressed state.',
  {
    attributes: [
      ['type', 'password'],
      ['revealable', true],
      ['default-value', 's3cret'],
    ],
  },
);

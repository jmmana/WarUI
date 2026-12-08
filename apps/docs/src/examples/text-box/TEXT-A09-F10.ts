import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F10',
  'Stateful adornments: password reveal toggle',
  'The reveal button exposes aria-pressed and changes its name.',
  {
    attributes: [
      ['type', 'password'],
      ['revealable', true],
      ['default-value', 'abc'],
    ],
  },
);

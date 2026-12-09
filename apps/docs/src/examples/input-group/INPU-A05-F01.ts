import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F01',
  'Currency and unit field',
  'The chosen currency changes the symbol and decimals.',
  {
    attributes: [
      ['label', 'Amount'],
      ['pattern', 'currency'],
      ['locale', 'en-US'],
    ],
    setup: ({ g }) => {
      g.values = { amount: '1234.5' };
    },
    code: "g.values = { amount: '1234.5' };",
  },
);

import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F09',
  'Quantity and range with slider',
  'The number and the slider update each other.',
  {
    attributes: [
      ['label', 'Quantity'],
      ['pattern', 'quantity'],
    ],
    setup: ({ g }) => {
      g.values = { quantity: '20', slider: '20' };
    },
    code: "g.values = { quantity: '20', slider: '20' };",
  },
);

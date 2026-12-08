import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F06',
  'Increment and decrement buttons',
  'Buttons step the number within its limits.',
  {
    attributes: [
      ['label', 'Guests'],
      ['steppers', true],
    ],
    setup: ({ g }) => {
      g.inputs = [{ name: 'value', type: 'number', value: '1' }];
      g.min = 0;
      g.max = 5;
    },
    code: "g.inputs = [{ name: 'value', type: 'number', value: '1' }];\ng.min = 0;\ng.max = 5;",
  },
);

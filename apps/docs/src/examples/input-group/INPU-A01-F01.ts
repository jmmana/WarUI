import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F01',
  'Prefix and suffix text addons',
  'Static text sits before and after the input and is not part of the value.',
  {
    attributes: [
      ['label', 'Price'],
      ['prefix', '$'],
      ['suffix', 'USD'],
    ],
    setup: ({ g, log, button }) => {
      button('Read value', () => log(`value: "${g.value}"`));
    },
    code: 'button(\'Read value\', () => log(`value: "${g.value}"`));',
  },
);

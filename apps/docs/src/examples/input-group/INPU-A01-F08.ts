import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F08',
  'Clear and reveal controls',
  'Clear and reveal buttons appear inside the group and act on the input.',
  {
    attributes: [
      ['label', 'Password'],
      ['clearable', true],
      ['revealable', true],
    ],
    setup: ({ g }) => {
      g.value = 'secret';
    },
    code: "g.value = 'secret';",
  },
);

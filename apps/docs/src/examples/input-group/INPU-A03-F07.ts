import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F07',
  'Generate and randomise',
  'A generator fills the field.',
  {
    attributes: [
      ['label', 'Password'],
      ['copyable', true],
    ],
    setup: ({ g, button }) => {
      g.generator = () => Math.random().toString(36).slice(2, 12);
      button('generate()', () => g.generate());
    },
    code: "g.generator = () => Math.random().toString(36).slice(2, 12);\nbutton('generate()', () => g.generate());",
  },
);

import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F05',
  'Data as text alternative',
  'A text form states the same content as the visuals.',
  {
    attributes: [
      ['label', 'Price'],
      ['prefix', '$'],
      ['suffix', 'USD'],
      ['text-alternative', true],
    ],
    setup: ({ g, log, button }) => {
      g.value = '40';
      button('describe()', () => log(g.describe()));
      g.addEventListener('war-input', () => g.requestUpdate());
    },
    code: "g.value = '40';\nbutton('describe()', () => log(g.describe()));\ng.addEventListener('war-input', () => g.requestUpdate());",
  },
);

import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F05',
  'Bidirectional text',
  'Mixed-direction text keeps a stable order in each part.',
  {
    attributes: [
      ['label', 'Mixed text'],
      ['prefix', 'ID'],
      ['suffix', '#'],
    ],
    setup: ({ g, button }) => {
      g.dir = 'rtl';
      g.value = 'abc-123 مرحبا';
      button('Isolate input as auto', () =>
        g.shadowRoot!.querySelector('input')!.setAttribute('dir', 'auto'),
      );
    },
    code: "g.dir = 'rtl';\ng.value = 'abc-123 \u0645\u0631\u062d\u0628\u0627';\nbutton('Isolate input as auto', () => g.shadowRoot!.querySelector('input')!.setAttribute('dir', 'auto'));",
  },
);

import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F10',
  'Empty `WarResizableBox` placeholder sizing (`width` & `height` with no slotted children)',
  'Renders a clean, usable resizable frame with active handles even when `WarResizableBox` has no slotted child elements yet (such as an empty canvas or placeholder slot).',
  {
    attributes: [
      ['width', '240'],
      ['height', '100'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.replaceChildren();
      button('Size of the empty box', () => log('empty: ' + size(s)));
      button('Drag the empty box', async () => {
        await drag(s, 'se', 40, 20);
        log('empty: ' + size(s));
      });
    },
    code: "s.replaceChildren();\nbutton('Size of the empty box', () => log('empty: ' + size(s)));\nbutton('Drag the empty box', async () => { await drag(s, 'se', 40, 20); log('empty: ' + size(s)); });",
  },
);

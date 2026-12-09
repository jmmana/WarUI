import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F12',
  'Maximum size bounds (`maxWidth`, `maxHeight`)',
  'Enforces maximum width (`maxWidth`) and maximum height (`maxHeight`) during pointer, touch, and keyboard resizing so a container never expands past its allowed maximum size.',
  {
    attributes: [
      ['max-width', '420'],
      ['max-height', '280'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag far larger', async () => {
        await drag(s, 'se', 600, 400);
        log('stopped at the maximum: ' + size(s));
      });
    },
    code: "button('Drag far larger', async () => { await drag(s, 'se', 600, 400); log('stopped at the maximum: ' + size(s)); });",
  },
);

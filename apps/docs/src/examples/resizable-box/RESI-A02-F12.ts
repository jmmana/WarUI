import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F12',
  'High-DPI display & print dimension stability',
  'The size is reported in CSS pixels, so it stays the same at any pixel ratio.',
  {
    setup: async (demo) => {
      const { s, log, button, doc } = demo;
      await s.updateComplete;
      button('Read size', () =>
        log(
          `devicePixelRatio ${doc.defaultView!.devicePixelRatio}: ${size(s)} CSS px`,
        ),
      );
      button('Drag east +40', async () => {
        await drag(s, 'e', 40, 0);
        log(`after drag: ${size(s)} CSS px`);
      });
    },
    code: "await s.updateComplete;\nbutton('Read size', () => log(`devicePixelRatio ${doc.defaultView!.devicePixelRatio}: ${size(s)} CSS px`));\nbutton('Drag east +40', async () => { await drag(s, 'e', 40, 0); log(`after drag: ${size(s)} CSS px`); });",
  },
);

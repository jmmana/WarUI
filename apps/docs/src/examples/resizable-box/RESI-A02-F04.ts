import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F04',
  'Simultaneous `minWidth` + `maxWidth` & `minHeight` + `maxHeight` range clamping',
  'Enforces both lower and upper bounds simultaneously so dimensions always remain within `[minWidth, maxWidth]` and `[minHeight, maxHeight]` across pointer drags, keyboard steps, and `setSize()` calls.',
  {
    attributes: [
      ['min-width', '200'],
      ['max-width', '400'],
      ['min-height', '100'],
      ['max-height', '240'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag smaller than both minimums', async () => {
        await drag(s, 'se', -400, -300);
        log(size(s));
      });
      button('Drag larger than both maximums', async () => {
        await drag(s, 'se', 800, 600);
        log(size(s));
      });
    },
    code: "button('Drag smaller than both minimums', async () => { await drag(s, 'se', -400, -300); log(size(s)); });\nbutton('Drag larger than both maximums', async () => { await drag(s, 'se', 800, 600); log(size(s)); });",
  },
);

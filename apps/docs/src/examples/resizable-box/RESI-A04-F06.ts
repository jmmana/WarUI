import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F06',
  'Lock/unlock toggle (`disabled`) preserving current dimensions',
  "Preserves the user's resized `width` and `height` when `disabled` is toggled to `true` (locking the frame) and restores interactive resizing when `disabled` is toggled back to `false`.",
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Resize', async () => {
        await drag(s, 'se', 50, 30);
        log(size(s));
      });
      button('Lock', async () => {
        s.disabled = true;
        await s.updateComplete;
        const before = size(s);
        log(`locked at ${before}, handles hidden`);
      });
      button('Unlock', () => {
        s.disabled = false;
        log('size kept: ' + size(s));
      });
    },
    code: "button('Resize', async () => { await drag(s, 'se', 50, 30); log(size(s)); });\nbutton('Lock', async () => { s.disabled = true; await s.updateComplete; const before = size(s); log(`locked at ${before}, handles hidden`); });\nbutton('Unlock', () => { s.disabled = false; log('size kept: ' + size(s)); });",
  },
);

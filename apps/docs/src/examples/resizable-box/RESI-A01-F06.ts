import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F06',
  'Double-click handle to reset to initial or default size',
  'Allows double-clicking a resize handle (`dblclick`) to reset the container back to its initial/configured size (`resetSize()`), emitting `war-resize` and `war-resize-end` so users can restore default',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Resize', async () => {
        await drag(s, 'se', 80, 50);
        log('resized: ' + size(s));
      });
      button('Double-click a handle', async () => {
        await s.updateComplete;
        s.shadowRoot!.querySelector('.handle.se')!.dispatchEvent(
          new MouseEvent('dblclick', { bubbles: true, composed: true }),
        );
        await s.updateComplete;
        log('reset: ' + size(s));
      });
    },
    code: "button('Resize', async () => { await drag(s, 'se', 80, 50); log('resized: ' + size(s)); });\nbutton('Double-click a handle', async () => { await s.updateComplete; s.shadowRoot!.querySelector('.handle.se')!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true })); await s.updateComplete; log('reset: ' + size(s)); });",
  },
);

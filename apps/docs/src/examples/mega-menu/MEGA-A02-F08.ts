import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F08',
  'Persistent and pinned panels',
  'Lets a panel stay open until closed, or be pinned for comparison while the user browses, with a clear control. Only one pinned panel is allowed at a time.',
  {
    setup: async (demo) => {
      const { s, log, button, doc } = demo;
      button('Pin Products', () => {
        s.pin('products');
        log('pinned: ' + s.getState().pinned);
      });
      button('Click outside', async () => {
        doc.body.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, composed: true }),
        );
        await s.updateComplete;
        log('open: ' + (s.value || 'none') + ' (pinned stays)');
      });
      button('Unpin and close', async () => {
        s.unpin('products');
        s.closePanel('api');
        await s.updateComplete;
        log('open: ' + (s.value || 'none'));
      });
    },
    code: "button('Pin Products', () => { s.pin('products'); log('pinned: ' + s.getState().pinned); });\nbutton('Click outside', async () => { doc.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true })); await s.updateComplete; log('open: ' + (s.value || 'none') + ' (pinned stays)'); });\nbutton('Unpin and close', async () => { s.unpin('products'); s.closePanel('api'); await s.updateComplete; log('open: ' + (s.value || 'none')); });",
  },
);

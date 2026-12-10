import { warMegaMenuExample, key } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F04',
  'Close on outside, scroll and route',
  'Closes panels on outside click, Escape, scrolling past a limit, route changes and focus leaving, each switchable, and restores focus where appropriate. Closing is predictable.',
  {
    setup: async (demo) => {
      const { s, log, button, doc } = demo;
      button('Click outside', async () => {
        s.open('products');
        doc.body.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, composed: true }),
        );
        await s.updateComplete;
        log('open: ' + (s.value || 'none'));
      });
      button('Route change', async () => {
        s.open('products');
        globalThis.dispatchEvent(new Event('war-route-change'));
        await s.updateComplete;
        log('open: ' + (s.value || 'none'));
      });
      button('Scroll (closeOnScroll)', async () => {
        s.closeOnScroll = true;
        s.open('products');
        globalThis.dispatchEvent(new Event('scroll'));
        await s.updateComplete;
        log('open: ' + (s.value || 'none'));
      });
      button('Escape', async () => {
        s.open('products');
        await key(s, '[data-id=products]', 'Escape');
        log('open: ' + (s.value || 'none'));
      });
    },
    code: "button('Click outside', async () => { s.open('products'); doc.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true })); await s.updateComplete; log('open: ' + (s.value || 'none')); });\nbutton('Route change', async () => { s.open('products'); globalThis.dispatchEvent(new Event('war-route-change')); await s.updateComplete; log('open: ' + (s.value || 'none')); });\nbutton('Scroll (closeOnScroll)', async () => { s.closeOnScroll = true; s.open('products'); globalThis.dispatchEvent(new Event('scroll')); await s.updateComplete; log('open: ' + (s.value || 'none')); });\nbutton('Escape', async () => { s.open('products'); await key(s, '[data-id=products]', 'Escape'); log('open: ' + (s.value || 'none')); });",
  },
);

import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F06',
  'Backdrop and page dimming',
  'Dims or blurs the page behind an open panel and optionally locks scroll, with a click on the backdrop closing the panel. The backdrop starts below the bar.',
  {
    attributes: [['backdrop', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Backdrop on', async () => {
        s.backdrop = true;
        await s.updateComplete;
        log('backdrop: ' + Boolean(s.shadowRoot!.querySelector('.backdrop')));
      });
      button('Backdrop off', async () => {
        s.backdrop = false;
        await s.updateComplete;
        log('backdrop: ' + Boolean(s.shadowRoot!.querySelector('.backdrop')));
      });
      button('Click the backdrop', async () => {
        s.backdrop = true;
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('.backdrop') as HTMLElement | null
        )?.click();
        await s.updateComplete;
        log('open: ' + (s.value || 'none'));
      });
    },
    code: "s.open('products');\nbutton('Backdrop on', async () => { s.backdrop = true; await s.updateComplete; log('backdrop: ' + Boolean(s.shadowRoot!.querySelector('.backdrop'))); });\nbutton('Backdrop off', async () => { s.backdrop = false; await s.updateComplete; log('backdrop: ' + Boolean(s.shadowRoot!.querySelector('.backdrop'))); });\nbutton('Click the backdrop', async () => { s.backdrop = true; await s.updateComplete; (s.shadowRoot!.querySelector('.backdrop') as HTMLElement | null)?.click(); await s.updateComplete; log('open: ' + (s.value || 'none')); });",
  },
);

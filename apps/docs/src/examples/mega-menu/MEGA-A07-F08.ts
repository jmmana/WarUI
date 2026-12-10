import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F08',
  'Tooltips and hover content',
  'Makes tooltips and hover details available on focus and by key, dismissible and persistent while hovered, and readable by assistive technology. Content never appears only on hover.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Focus a link with a preview', async () => {
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement
        ).focus();
        await s.updateComplete;
        log('card: ' + s.shadowRoot!.querySelector('.card')?.textContent);
      });
    },
    code: "s.open('products');\nbutton('Focus a link with a preview', async () => { await s.updateComplete; (s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement).focus(); await s.updateComplete; log('card: ' + s.shadowRoot!.querySelector('.card')?.textContent); });",
  },
);

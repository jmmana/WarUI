import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F12',
  'Hover cards for single links',
  'Shows a small preview card when hovering or focusing a link with a description or image, without opening a full panel, for menus that need light help. Cards can be disabled.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Focus Servers', async () => {
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement
        ).focus();
        await s.updateComplete;
        log('card: ' + s.shadowRoot!.querySelector('.card')?.textContent);
      });
      button('Hide the card', async () => {
        (
          s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement
        ).blur();
        await s.updateComplete;
        log('card: ' + Boolean(s.shadowRoot!.querySelector('.card')));
      });
    },
    code: "s.open('products');\nbutton('Focus Servers', async () => { await s.updateComplete; (s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement).focus(); await s.updateComplete; log('card: ' + s.shadowRoot!.querySelector('.card')?.textContent); });\nbutton('Hide the card', async () => { (s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement).blur(); await s.updateComplete; log('card: ' + Boolean(s.shadowRoot!.querySelector('.card'))); });",
  },
);

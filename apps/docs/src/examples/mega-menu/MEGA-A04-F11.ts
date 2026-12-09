import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F11',
  'Off-canvas and side drawer menus',
  'Offers a side drawer from either edge with an overlay, a focus trap while open and an open and close button, as an alternative to a top bar. The edge follows the reading direction.',
  {
    attributes: [
      ['collapse-below', '99999'],
      ['mobile-mode', 'drawer'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Open the drawer', async () => {
        await wait(60);
        s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click();
        await s.updateComplete;
        log(
          `drawer: position ${getComputedStyle(s.shadowRoot!.querySelector('.drawer')!).position}, backdrop ${Boolean(s.shadowRoot!.querySelector('.backdrop'))}`,
        );
      });
      button('Close it', async () => {
        s.shadowRoot!.querySelector<HTMLElement>('.drawer .back')?.click();
        await s.updateComplete;
        log('open: ' + s.getState().mobileOpen);
      });
    },
    code: "button('Open the drawer', async () => { await wait(60); s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click(); await s.updateComplete; log(`drawer: position ${getComputedStyle(s.shadowRoot!.querySelector('.drawer')!).position}, backdrop ${Boolean(s.shadowRoot!.querySelector('.backdrop'))}`); });\nbutton('Close it', async () => { s.shadowRoot!.querySelector<HTMLElement>('.drawer .back')?.click(); await s.updateComplete; log('open: ' + s.getState().mobileOpen); });",
  },
);

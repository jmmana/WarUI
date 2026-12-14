import { warMegaMenuExample, key, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F12',
  'Escape and back navigation',
  'Escape closes the current layer and returns to its trigger, and a back control or key goes up one level in nested or mobile views, so users never feel lost. Nested levels are traversed in order.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Open a submenu, then Escape twice', async () => {
        s.open('products');
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-sub=Storage]') as HTMLElement
        ).click();
        await s.updateComplete;
        await key(s, '.sub .link', 'Escape');
        log('first Escape: sub closed, panel open=' + s.value);
        await key(s, '[data-sub=Storage]', 'Escape');
        log('second Escape: open=' + (s.value || 'none'));
      });
      button('Mobile back button', async () => {
        s.collapseBelow = 99999;
        s.mobileMode = 'drilldown';
        await wait(60);
        s.shadowRoot!.querySelector<HTMLElement>('.burger')?.click();
        await s.updateComplete;
        s.shadowRoot!.querySelectorAll<HTMLElement>(
          '.drawer .item',
        )[1]?.click();
        await s.updateComplete;
        log('drilled: ' + s.getState().drill);
        s.shadowRoot!.querySelector<HTMLElement>('.back')?.click();
        await s.updateComplete;
        log('after Back: ' + (s.getState().drill || 'top level'));
      });
    },
    code: "button('Open a submenu, then Escape twice', async () => { s.open('products'); await s.updateComplete; (s.shadowRoot!.querySelector('[data-sub=Storage]') as HTMLElement).click(); await s.updateComplete; await key(s, '.sub .link', 'Escape'); log('first Escape: sub closed, panel open=' + s.value); await key(s, '[data-sub=Storage]', 'Escape'); log('second Escape: open=' + (s.value || 'none')); });\nbutton('Mobile back button', async () => { s.collapseBelow = 99999; s.mobileMode = 'drilldown'; await wait(60); s.shadowRoot!.querySelector<HTMLElement>('.burger')?.click(); await s.updateComplete; s.shadowRoot!.querySelectorAll<HTMLElement>('.drawer .item')[1]?.click(); await s.updateComplete; log('drilled: ' + s.getState().drill); s.shadowRoot!.querySelector<HTMLElement>('.back')?.click(); await s.updateComplete; log('after Back: ' + (s.getState().drill || 'top level')); });",
  },
);

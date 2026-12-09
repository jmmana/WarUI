import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F03',
  'Touch targets and spacing',
  'Enlarges targets and spacing on touch devices and provides comfortable and compact densities, avoiding accidental taps between links. Targets meet recognised minimums.',
  {
    attributes: [
      ['touch-targets', 'large'],
      ['collapse-below', '99999'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Open the menu', async () => {
        await wait(60);
        s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click();
        await s.updateComplete;
        const r = s
          .shadowRoot!.querySelector('.drawer .item')!
          .getBoundingClientRect();
        log(
          `row height ${Math.round(r.height)}px, burger ${Math.round(s.shadowRoot!.querySelector('.burger')!.getBoundingClientRect().height)}px`,
        );
      });
      button('Normal targets', () => {
        s.touchTargets = 'auto';
      });
    },
    code: "button('Open the menu', async () => { await wait(60); s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click(); await s.updateComplete; const r = s.shadowRoot!.querySelector('.drawer .item')!.getBoundingClientRect(); log(`row height ${Math.round(r.height)}px, burger ${Math.round(s.shadowRoot!.querySelector('.burger')!.getBoundingClientRect().height)}px`); });\nbutton('Normal targets', () => { s.touchTargets = 'auto'; });",
  },
);

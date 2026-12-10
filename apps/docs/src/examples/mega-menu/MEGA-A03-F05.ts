import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F05',
  'Skip links and landmarks',
  'Provides a skip link and clear landmark roles, so users can jump past the menu, and keeps the menu as a navigation region with a name. Several menus can coexist.',
  {
    attributes: [['skip-target', '#content']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Read landmarks', async () => {
        await s.updateComplete;
        log(
          `skip link -> ${s.shadowRoot!.querySelector('.skip')?.getAttribute('href')}; nav "${s.shadowRoot!.querySelector('nav')?.getAttribute('aria-label')}"`,
        );
      });
      button('Focus the skip link', async () => {
        (s.shadowRoot!.querySelector('.skip') as HTMLElement).focus();
        await s.updateComplete;
        log(
          'visible when focused, top: ' +
            getComputedStyle(s.shadowRoot!.querySelector('.skip')!)
              .insetBlockStart,
        );
      });
    },
    code: "button('Read landmarks', async () => { await s.updateComplete; log(`skip link -> ${s.shadowRoot!.querySelector('.skip')?.getAttribute('href')}; nav \"${s.shadowRoot!.querySelector('nav')?.getAttribute('aria-label')}\"`); });\nbutton('Focus the skip link', async () => { (s.shadowRoot!.querySelector('.skip') as HTMLElement).focus(); await s.updateComplete; log('visible when focused, top: ' + getComputedStyle(s.shadowRoot!.querySelector('.skip')!).insetBlockStart); });",
  },
);

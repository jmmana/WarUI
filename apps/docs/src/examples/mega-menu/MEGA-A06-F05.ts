import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F05',
  'Transparent and overlay headers',
  'Shows a transparent bar over a hero image that becomes solid on scroll or when a panel opens, with colour and logo variants. The change animates.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Overlay variant', () => {
        s.variant = 'overlay';
        log(
          `position ${getComputedStyle(s).position}, background ${getComputedStyle(s.shadowRoot!.querySelector('.bar')!).backgroundColor}`,
        );
      });
      button('Solid', () => {
        s.variant = 'solid';
        log('position ' + getComputedStyle(s).position);
      });
    },
    code: "button('Overlay variant', () => { s.variant = 'overlay'; log(`position ${getComputedStyle(s).position}, background ${getComputedStyle(s.shadowRoot!.querySelector('.bar')!).backgroundColor}`); });\nbutton('Solid', () => { s.variant = 'solid'; log('position ' + getComputedStyle(s).position); });",
  },
);

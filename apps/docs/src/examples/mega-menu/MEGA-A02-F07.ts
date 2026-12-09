import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F07',
  'Sticky and scroll-aware bar',
  'Keeps the bar fixed at the top, shrinks or hides it on scroll down and shows it on scroll up, with panels following. The behaviour is configurable.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const m of ['none', 'sticky', 'hide-on-scroll'] as const)
        button(m, () => {
          s.sticky = m;
          log(`sticky=${m}, data-sticky=${s.hasAttribute('data-sticky')}`);
        });
      button('Scroll the page down and back', async () => {
        s.sticky = 'hide-on-scroll';
        const y = scrollY;
        scrollTo(0, y + 400);
        await wait(150);
        log('hidden while scrolling down: ' + s.hasAttribute('data-hidden'));
        scrollTo(0, y);
        await wait(150);
        log('hidden after scrolling up: ' + s.hasAttribute('data-hidden'));
      });
    },
    code: "for (const m of ['none', 'sticky', 'hide-on-scroll'] as const) button(m, () => { s.sticky = m; log(`sticky=${m}, data-sticky=${s.hasAttribute('data-sticky')}`); });\nbutton('Scroll the page down and back', async () => { s.sticky = 'hide-on-scroll'; const y = scrollY; scrollTo(0, y + 400); await wait(150); log('hidden while scrolling down: ' + s.hasAttribute('data-hidden')); scrollTo(0, y); await wait(150); log('hidden after scrolling up: ' + s.hasAttribute('data-hidden')); });",
  },
);

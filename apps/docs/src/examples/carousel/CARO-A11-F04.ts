import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F04',
  'Background tab & off-viewport IntersectionObserver autoplay suspension',
  'Autoplay stops while the carousel is scrolled out of view or the tab is hidden.',
  {
    attributes: [['loop', true]],
    setup: ({ s, log, button }) => {
      s.autoplayDelay = 1000;
      s.addEventListener('war-autoplay-change', () =>
        log(`playing ${s.playing}`),
      );
      s.autoplay = true;
      button('Move it off screen', () => {
        s.style.marginBlockStart = '200vh';
      });
      button('Bring it back', () => {
        s.style.marginBlockStart = '';
      });
    },
    code: "s.autoplayDelay = 1000;\ns.addEventListener('war-autoplay-change', () => log(`playing ${s.playing}`));\ns.autoplay = true;\nbutton('Move it off screen', () => { s.style.marginBlockStart = '200vh'; });\nbutton('Bring it back', () => { s.style.marginBlockStart = ''; });",
  },
);

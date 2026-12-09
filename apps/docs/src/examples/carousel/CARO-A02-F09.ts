import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F09',
  'Autoplay controller with hover/focus pause & Play/Pause toggle button',
  'Autoplay advances on a timer, stops while the pointer or focus is inside and has its own pause button.',
  {
    attributes: [
      ['autoplay', true],
      ['loop', true],
    ],
    setup: ({ s, log, button }) => {
      s.autoplayDelay = 1500;
      s.autoplay = true;
      button('Pause', () => {
        s.pause();
        log(`playing ${s.playing}`);
      });
      button('Play', () => {
        s.play();
        log(`playing ${s.playing}`);
      });
    },
    code: "s.autoplayDelay = 1500;\ns.autoplay = true;\nbutton('Pause', () => { s.pause(); log(`playing ${s.playing}`); });\nbutton('Play', () => { s.play(); log(`playing ${s.playing}`); });",
  },
);

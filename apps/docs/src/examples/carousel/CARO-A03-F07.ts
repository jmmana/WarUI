import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F07',
  'Programmatic navigation & state inspection API (goTo, prev, next, war-slide-change)',
  'goTo, next and prev move the carousel and getState reports where it is.',
  {
    setup: ({ s, log, button }) => {
      button('goTo(3)', () => {
        log(`goTo returned ${s.goTo(3)}`);
      });
      button('next()', () => {
        s.next();
      });
      button('prev()', () => {
        s.prev();
      });
      button('getState()', () => log(s.getState()));
    },
    code: "button('goTo(3)', () => { log(`goTo returned ${s.goTo(3)}`); });\nbutton('next()', () => { s.next(); });\nbutton('prev()', () => { s.prev(); });\nbutton('getState()', () => log(s.getState()));",
  },
);

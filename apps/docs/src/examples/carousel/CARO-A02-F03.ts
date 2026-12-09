import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F03',
  'Seamless infinite loop mode (loop="true") with virtual/cloned wrap-around',
  'With loop, next on the last slide returns to the first and prev on the first goes to the last, with both arrows always enabled. Slides are not cloned.',
  {
    attributes: [['loop', true]],
    setup: ({ s, log, button }) => {
      s.loop = true;
      button('Previous', () => {
        s.prev();
        log(`slide ${s.activeIndex + 1} of ${s.slideTotal}`);
      });
      button('Next', () => {
        s.next();
        log(`slide ${s.activeIndex + 1} of ${s.slideTotal}`);
      });
      button('Go to last', () => {
        s.goTo(s.slideTotal - 1);
        log(`canNext ${s.getState().canNext}`);
      });
    },
    code: "s.loop = true;\nbutton('Previous', () => { s.prev(); log(`slide ${s.activeIndex + 1} of ${s.slideTotal}`); });\nbutton('Next', () => { s.next(); log(`slide ${s.activeIndex + 1} of ${s.slideTotal}`); });\nbutton('Go to last', () => { s.goTo(s.slideTotal - 1); log(`canNext ${s.getState().canNext}`); });",
  },
);

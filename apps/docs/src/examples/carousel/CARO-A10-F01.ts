import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F01',
  'Plain JavaScript & TypeScript Custom Element API (<war-carousel>)',
  'The element works with plain DOM calls and typed events.',
  {
    setup: ({ s, log, button }) => {
      button('next()', () => {
        s.next();
        log(`activeIndex ${s.activeIndex}`);
      });
      button('activeIndex = 4', async () => {
        s.activeIndex = 4;
        await s.updateComplete;
        log(s.getState());
      });
    },
    code: "button('next()', () => { s.next(); log(`activeIndex ${s.activeIndex}`); });\nbutton('activeIndex = 4', async () => { s.activeIndex = 4; await s.updateComplete; log(s.getState()); });",
  },
);

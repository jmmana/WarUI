import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F03',
  'Horizontal and vertical axis orientation (orientation)',
  'The orientation attribute turns the track into a vertical one, with arrows and keys following.',
  {
    setup: async ({ s, log, button }) => {
      s.slidesPerView = 1;
      button('Vertical', async () => {
        s.orientation = 'vertical';
        await s.updateComplete;
        log(`orientation ${s.orientation}, Down arrow moves forward`);
      });
      button('Horizontal', async () => {
        s.orientation = 'horizontal';
        await s.updateComplete;
        log(`orientation ${s.orientation}`);
      });
      button('Next', () => {
        s.next();
        log(`slide ${s.activeIndex + 1}`);
      });
    },
    code: "s.slidesPerView = 1;\nbutton('Vertical', async () => { s.orientation = 'vertical'; await s.updateComplete; log(`orientation ${s.orientation}, Down arrow moves forward`); });\nbutton('Horizontal', async () => { s.orientation = 'horizontal'; await s.updateComplete; log(`orientation ${s.orientation}`); });\nbutton('Next', () => { s.next(); log(`slide ${s.activeIndex + 1}`); });",
  },
);

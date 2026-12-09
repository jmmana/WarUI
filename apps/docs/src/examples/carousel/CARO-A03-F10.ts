import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F10',
  'URL hash / query parameter deep-linking (hashNavigation)',
  'hashNavigation writes the slide into the URL hash and follows it back. Query parameters are not read.',
  {
    attributes: [['hash-navigation', true]],
    setup: ({ s, log, button }) => {
      s.id = 'gallery';
      s.hashNavigation = true;
      button('Next', () => {
        s.next();
        log(`hash is ${location.hash}`);
      });
      button('Set #gallery-5', async () => {
        location.hash = 'gallery-5';
        await new Promise((done) => setTimeout(done, 50));
        log(`slide ${s.activeIndex + 1}`);
      });
    },
    code: "s.id = 'gallery';\ns.hashNavigation = true;\nbutton('Next', () => { s.next(); log(`hash is ${location.hash}`); });\nbutton('Set #gallery-5', async () => { location.hash = 'gallery-5'; await new Promise((done) => setTimeout(done, 50)); log(`slide ${s.activeIndex + 1}`); });",
  },
);

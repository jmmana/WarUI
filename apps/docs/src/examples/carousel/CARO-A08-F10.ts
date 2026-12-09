import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F10',
  'Edge fade gradient masks (edgeFade) for multi-card horizontal carousels',
  'The fade width follows a token.',
  {
    attributes: [['edge-fade', true]],
    setup: ({ s, log, button }) => {
      s.slidesPerView = 3.4;
      s.edgeFade = true;
      for (const size of ['2rem', '6rem'])
        button(`Fade ${size}`, () => {
          s.style.setProperty('--war-carousel-fade', size);
          s.next();
          log(`--war-carousel-fade ${size}`);
        });
    },
    code: "s.slidesPerView = 3.4;\ns.edgeFade = true;\nfor (const size of ['2rem', '6rem']) button(`Fade ${size}`, () => { s.style.setProperty('--war-carousel-fade', size); s.next(); log(`--war-carousel-fade ${size}`); });",
  },
);

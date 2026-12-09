import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F12',
  'Click-to-center / click-to-select inactive slide (clickSlideToSelect)',
  'Clicking a peeking slide makes it the active, centred one.',
  {
    attributes: [
      ['center-mode', true],
      ['click-slide-to-select', true],
    ],
    setup: ({ s, log, button }) => {
      s.centerMode = true;
      s.slidesPerView = 2.2;
      s.clickSlideToSelect = true;
      log('Click a slide at the side.');
      button('Click slide 3', () => {
        s.slides[2]!.click();
        log(`active slide ${s.activeIndex + 1}`);
      });
    },
    code: "s.centerMode = true;\ns.slidesPerView = 2.2;\ns.clickSlideToSelect = true;\nlog('Click a slide at the side.');\nbutton('Click slide 3', () => { s.slides[2]!.click(); log(`active slide ${s.activeIndex + 1}`); });",
  },
);

import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F04',
  'Transition effects (slide, fade, coverflow, cards-stack, scale)',
  'The effect attribute switches how one slide gives way to the next.',
  {
    setup: ({ s, log, button }) => {
      s.centerMode = true;
      s.slidesPerView = 1.6;
      for (const effect of [
        'slide',
        'fade',
        'coverflow',
        'cards-stack',
        'scale',
      ] as const)
        button(effect, () => {
          s.effect = effect;
          s.centerMode = effect === 'coverflow' || effect === 'scale';
          s.slidesPerView = s.centerMode ? 1.6 : 1;
          log(`effect ${s.effect}`);
        });
      button('Next', () => {
        s.next();
        log(`slide ${s.activeIndex + 1}`);
      });
    },
    code: "s.centerMode = true;\ns.slidesPerView = 1.6;\nfor (const effect of ['slide', 'fade', 'coverflow', 'cards-stack', 'scale'] as const) button(effect, () => {\n  s.effect = effect;\n  s.centerMode = effect === 'coverflow' || effect === 'scale';\n  s.slidesPerView = s.centerMode ? 1.6 : 1;\n  log(`effect ${s.effect}`);\n});\nbutton('Next', () => { s.next(); log(`slide ${s.activeIndex + 1}`); });",
  },
);

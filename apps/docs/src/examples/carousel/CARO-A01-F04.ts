import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F04',
  'Center-stage active slide focus with flanking peek (centerMode)',
  'centerMode keeps the active slide in the middle with its neighbours peeking in.',
  {
    attributes: [['center-mode', true]],
    setup: async ({ s, log, button }) => {
      s.centerMode = true;
      s.slidesPerView = 1.6;
      s.gap = 12;
      for (const i of [0, 2, 4])
        button(`Show ${i + 1}`, async () => {
          s.goTo(i);
          await new Promise((done) => setTimeout(done, 500));
          const slide = s.slides[i]!.getBoundingClientRect();
          const view = s
            .shadowRoot!.querySelector('.viewport')!
            .getBoundingClientRect();
          log(
            `slide ${i + 1} is ${Math.abs(slide.left + slide.width / 2 - (view.left + view.width / 2)).toFixed(1)}px from the centre`,
          );
        });
    },
    code: "s.centerMode = true;\ns.slidesPerView = 1.6;\ns.gap = 12;\nfor (const i of [0, 2, 4]) button(`Show ${i + 1}`, async () => {\n  s.goTo(i);\n  await new Promise((done) => setTimeout(done, 500));\n  const slide = s.slides[i]!.getBoundingClientRect();\n  const view = s.shadowRoot!.querySelector('.viewport')!.getBoundingClientRect();\n  log(`slide ${i + 1} is ${Math.abs(slide.left + slide.width / 2 - (view.left + view.width / 2)).toFixed(1)}px from the centre`);\n});",
  },
);

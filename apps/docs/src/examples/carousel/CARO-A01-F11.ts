import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F11',
  'Slide snap alignment modes (start, center, end)',
  'align decides where the active slide rests inside the viewport.',
  {
    setup: async ({ s, log, button }) => {
      s.slidesPerView = 2;
      s.gap = 8;
      for (const align of ['start', 'center', 'end'] as const)
        button(align, async () => {
          s.align = align;
          s.goTo(2);
          await new Promise((done) => setTimeout(done, 700));
          const view = s
            .shadowRoot!.querySelector('.viewport')!
            .getBoundingClientRect();
          const slide = s.slides[2]!.getBoundingClientRect();
          log(
            `${align}: slide 3 left edge ${Math.round(slide.left - view.left)}px, right edge ${Math.round(view.right - slide.right)}px`,
          );
        });
    },
    code: "s.slidesPerView = 2;\ns.gap = 8;\nfor (const align of ['start', 'center', 'end'] as const) button(align, async () => {\n  s.align = align;\n  s.goTo(2);\n  await new Promise((done) => setTimeout(done, 700));\n  const view = s.shadowRoot!.querySelector('.viewport')!.getBoundingClientRect();\n  const slide = s.slides[2]!.getBoundingClientRect();\n  log(`${align}: slide 3 left edge ${Math.round(slide.left - view.left)}px, right edge ${Math.round(view.right - slide.right)}px`);\n});",
  },
);

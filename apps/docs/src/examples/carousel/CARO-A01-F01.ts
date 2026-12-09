import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F01',
  'Single-slide and multi-slide per-view viewport (slidesPerView)',
  'Slides per view and gap size the slides exactly, including fractional values that peek the next slide.',
  {
    setup: async ({ s, log, button }) => {
      s.slidesPerView = 2.5;
      s.gap = 12;
      for (const n of [1, 2, 3, 1.5, 2.5]) {
        button(`${n} per view`, async () => {
          s.slidesPerView = n;
          await s.updateComplete;
          const width = s.slides[0]!.getBoundingClientRect().width;
          log(
            `${n} per view: each slide is ${width.toFixed(1)}px with a ${s.gap}px gap`,
          );
        });
      }
      button('Wider gap', async () => {
        s.gap += 8;
        await s.updateComplete;
        log(
          `gap ${s.gap}px, slide ${s.slides[0]!.getBoundingClientRect().width.toFixed(1)}px`,
        );
      });
    },
    code: "s.slidesPerView = 2.5;\ns.gap = 12;\nfor (const n of [1, 2, 3, 1.5, 2.5]) {\n  button(`${n} per view`, async () => {\n    s.slidesPerView = n;\n    await s.updateComplete;\n    const width = s.slides[0]!.getBoundingClientRect().width;\n    log(`${n} per view: each slide is ${width.toFixed(1)}px with a ${s.gap}px gap`);\n  });\n}\nbutton('Wider gap', async () => {\n  s.gap += 8;\n  await s.updateComplete;\n  log(`gap ${s.gap}px, slide ${s.slides[0]!.getBoundingClientRect().width.toFixed(1)}px`);\n});",
  },
);

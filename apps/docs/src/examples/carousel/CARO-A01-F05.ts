import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F05',
  'Declarative container-based responsive breakpoints (breakpoints)',
  'Breakpoints follow the width of the carousel itself, not the window.',
  {
    setup: async ({ s, log, button }) => {
      s.breakpoints = {
        '0': { slidesPerView: 1 },
        '420': { slidesPerView: 2, gap: 8 },
        '640': { slidesPerView: 3, gap: 16 },
      };
      for (const width of [320, 500, 700])
        button(`${width}px wide`, async () => {
          s.style.inlineSize = `${width}px`;
          await new Promise((done) => setTimeout(done, 100));
          const w = s.slides[0]!.getBoundingClientRect().width;
          log(
            `container ${Math.round(s.getBoundingClientRect().width)}px shows ${Math.round(s.getBoundingClientRect().width / w)} slides of ${w.toFixed(0)}px`,
          );
        });
    },
    code: "s.breakpoints = { '0': { slidesPerView: 1 }, '420': { slidesPerView: 2, gap: 8 }, '640': { slidesPerView: 3, gap: 16 } };\nfor (const width of [320, 500, 700]) button(`${width}px wide`, async () => {\n  s.style.inlineSize = `${width}px`;\n  await new Promise((done) => setTimeout(done, 100));\n  const w = s.slides[0]!.getBoundingClientRect().width;\n  log(`container ${Math.round(s.getBoundingClientRect().width)}px shows ${Math.round(s.getBoundingClientRect().width / w)} slides of ${w.toFixed(0)}px`);\n});",
  },
);

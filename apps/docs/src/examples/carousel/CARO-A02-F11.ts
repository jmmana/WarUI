import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F11',
  'Per-slide custom autoplay duration (data-war-autoplay-delay)',
  'A slide with data-war-autoplay-delay stays for its own time.',
  {
    attributes: [['loop', true]],
    setup: ({ s, log }) => {
      s.slides[0]!.setAttribute('data-war-autoplay-delay', '4000');
      s.slides[1]!.setAttribute('data-war-autoplay-delay', '800');
      let last = performance.now();
      s.addEventListener('war-slide-change', (event) => {
        const now = performance.now();
        log(
          `slide ${(event as CustomEvent<{ previous: number }>).detail.previous + 1} stayed ${((now - last) / 1000).toFixed(1)}s`,
        );
        last = now;
      });
      s.autoplayDelay = 1500;
      s.autoplay = true;
    },
    code: "s.slides[0]!.setAttribute('data-war-autoplay-delay', '4000');\ns.slides[1]!.setAttribute('data-war-autoplay-delay', '800');\nlet last = performance.now();\ns.addEventListener('war-slide-change', (event) => {\n  const now = performance.now();\n  log(`slide ${(event as CustomEvent<{ previous: number }>).detail.previous + 1} stayed ${((now - last) / 1000).toFixed(1)}s`);\n  last = now;\n});\ns.autoplayDelay = 1500;\ns.autoplay = true;",
  },
);

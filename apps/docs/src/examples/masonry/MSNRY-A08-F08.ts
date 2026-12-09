import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F08',
  'ResizeObserver without layout thrashing',
  'With observe-resize, an item that changes height is re-packed once per frame, however many items change together.',
  {
    attributes: [['observe-resize', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      let layouts = 0;
      s.addEventListener('war-layout', () => (layouts += 1));
      button('Grow 5 cards at once', () => {
        layouts = 0;
        for (const card of Array.from(s.children).slice(0, 5))
          (card as HTMLElement).style.minBlockSize = '220px';
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            log(`layouts after 5 resizes: ${layouts}`),
          ),
        );
      });
    },
    code: "s.observeResize = true;\ncards.slice(0, 5).forEach((c) => (c.style.minBlockSize = '220px'));\n// war-layout fires once, not five times",
  },
);

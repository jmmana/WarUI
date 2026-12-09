import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F05',
  'Density modes',
  'Predefined density presets (compact, comfortable, spacious) that adjust gaps, minimum column widths and optionally font scaling in one property.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      for (const d of ['compact', 'comfortable', 'spacious'] as const)
        button(d, () => {
          s.density = d;
          s.layout();
          log(`${d}: ${summary(s)}`);
        });
    },
    code: "await s.updateComplete;\nfor (const d of ['compact', 'comfortable', 'spacious'] as const)\n  button(d, () => { s.density = d; s.layout(); log(`${d}: ${summary(s)}`); });",
  },
);

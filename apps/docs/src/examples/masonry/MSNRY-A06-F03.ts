import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F03',
  'Density token sets',
  'Separate token sets for compact, comfortable and spacious densities that adjust gaps, padding and minimum sizes in a coordinated way.',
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
    code: "await s.updateComplete;\nfor (const d of ['compact', 'comfortable', 'spacious'] as const) button(d, () => { s.density = d; s.layout(); log(`${d}: ${summary(s)}`); });",
  },
);

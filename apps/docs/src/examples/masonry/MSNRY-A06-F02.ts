import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F02',
  'Light and dark colour schemes',
  'Built-in support for light and dark schemes that switch automatically with the user\u2019s preferred colour scheme or via an explicit property.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      for (const t of ['auto', 'light', 'dark'] as const)
        button(t, () => {
          s.theme = t;
          log(`theme=${t}`);
        });
    },
    code: "await s.updateComplete;\nfor (const t of ['auto', 'light', 'dark'] as const) button(t, () => { s.theme = t; log(`theme=${t}`); });",
  },
);

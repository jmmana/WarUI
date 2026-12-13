import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F05',
  "Density modes",
  "Compact, comfortable and spacious spacing.",
  {
    props: {},
    run: async ({ s, u }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const) {
        s.density = density;
        await u();
      }
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious'] as const) {\n  s.density = density;\n  await u();\n}",
  },
);

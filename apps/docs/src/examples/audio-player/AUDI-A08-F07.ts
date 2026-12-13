import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F07',
  "Scrubber thumb and track",
  "Thumb shapes, hover-only thumbs and a track height token.",
  {
    props: {},
    run: async ({ s, u }) => {
      for (const shape of ['circle', 'pill', 'bar', 'none'] as const) {
        s.thumbShape = shape;
        await u();
      }
      s.showThumbOnHover = true;
      await u();
    },
    code: "for (const shape of ['circle', 'pill', 'bar', 'none'] as const) {\n  s.thumbShape = shape;\n  await u();\n}\ns.showThumbOnHover = true;\nawait u();",
  },
);

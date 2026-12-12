import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F04',
  "Surface skins",
  "Elevated, outlined, glass, flat and transparent surfaces.",
  {
    props: {},
    run: async ({ s, u }) => {
      for (const surface of ['elevated', 'outlined', 'glass', 'flat', 'transparent'] as const) {
        s.surface = surface;
        await u();
      }
    },
    code: "for (const surface of ['elevated', 'outlined', 'glass', 'flat', 'transparent'] as const) {\n  s.surface = surface;\n  await u();\n}",
  },
);

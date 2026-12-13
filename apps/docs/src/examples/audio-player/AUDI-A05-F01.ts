import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F01',
  "Five layout variants",
  "Standard, compact, card, minimal and floating presets.",
  {
    props: {},
    run: async ({ s, u }) => {
      for (const variant of ['standard', 'compact', 'card', 'minimal', 'floating'] as const) {
        s.variant = variant;
        await u();
      }
    },
    code: "for (const variant of ['standard', 'compact', 'card', 'minimal', 'floating'] as const) {\n  s.variant = variant;\n  await u();\n}",
  },
);

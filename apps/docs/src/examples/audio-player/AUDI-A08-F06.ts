import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F06',
  "Play button styles",
  "Solid circle, solid rounded, soft and ghost.",
  {
    props: {},
    run: async ({ s, u }) => {
      for (const style of ['solid-circle', 'solid-rounded', 'soft', 'ghost'] as const) {
        s.playButtonStyle = style;
        await u();
      }
    },
    code: "for (const style of ['solid-circle', 'solid-rounded', 'soft', 'ghost'] as const) {\n  s.playButtonStyle = style;\n  await u();\n}",
  },
);

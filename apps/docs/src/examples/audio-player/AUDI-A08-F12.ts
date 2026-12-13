import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F12',
  "Print stylesheet",
  "Prints a clean card, hides, or prints as is.",
  {
    props: {},
    run: async ({ s, u }) => {
      for (const mode of ['summary-card', 'hide', 'as-is'] as const) {
        s.printMode = mode;
        await u();
      }
    },
    code: "for (const mode of ['summary-card', 'hide', 'as-is'] as const) {\n  s.printMode = mode;\n  await u();\n}",
  },
);

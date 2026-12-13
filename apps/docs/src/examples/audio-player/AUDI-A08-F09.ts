import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F09',
  "Custom icon slots",
  "Replace the play, pause, volume and skip icons.",
  {
    props: { showSkipButtons: true },
    run: async ({ s, u }) => {
      await s.play();
      await u();
    },
    code: "await s.play();\nawait u();",
  },
);

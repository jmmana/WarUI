import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F01',
  "Play, pause and stop transport",
  "Play, pause and stop controls that follow the real audio state, even when something outside pauses it.",
  {
    props: {},
    run: async ({ s, F, u }) => {
      await s.play();
      await u();
      F.media.pause();
      await u();
      s.stop();
      await u();
    },
    code: "\nawait s.play();\nawait u();\nF.media.pause();\nawait u();\ns.stop();\nawait u();\n",
  },
);

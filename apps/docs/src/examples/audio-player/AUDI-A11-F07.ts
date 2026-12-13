import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F07',
  "Deterministic test hooks",
  "State attributes on the host make tests independent of timing.",
  {
    props: { variant: 'card' },
    run: async ({ s, F, u }) => {
      await s.play();
      await u();
      s.pause();
      F.tick(5);
      await u();
      s.toggleMute();
      await u();
      F.end();
      await u();
    },
    code: "await s.play();\nawait u();\ns.pause();\nF.tick(5);\nawait u();\ns.toggleMute();\nawait u();\nF.end();\nawait u();",
  },
);

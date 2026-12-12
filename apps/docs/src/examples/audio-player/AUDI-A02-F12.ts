import { audioPlayerDemo, audioPlayerFakeContext } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F12',
  "Reduced-motion static fallback",
  "The live visualizer becomes a static waveform when motion is reduced.",
  {
    props: { visualizer: 'spectrum', motion: 'reduce', audioContextFactory: () => audioPlayerFakeContext() },
    run: async ({ s, u }) => {
      await s.play();
      await new Promise((done) => setTimeout(done, 40));
      await u();
      s.respectReducedMotion = false;
      await u();
    },
    code: "\nawait s.play();\nawait new Promise((done) => setTimeout(done, 40));\nawait u();\ns.respectReducedMotion = false;\nawait u();\n",
  },
);

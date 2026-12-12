import { audioPlayerDemo, audioPlayerFakeContext } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F04',
  "Real-time frequency spectrum",
  "Live FFT bars while the audio plays.",
  {
    props: { visualizer: 'spectrum', audioContextFactory: () => audioPlayerFakeContext(0.5) },
    run: async ({ s, u }) => {
      await s.play();
      await new Promise((done) => setTimeout(done, 40));
      await u();
      s.pause();
      await u();
    },
    code: "\nawait s.play();\nawait new Promise((done) => setTimeout(done, 40));\nawait u();\ns.pause();\nawait u();\n",
  },
);

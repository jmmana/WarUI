import { audioPlayerDemo, audioPlayerFakeContext } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F05',
  "Real-time oscilloscope",
  "The time-domain wave with a configurable stroke.",
  {
    props: { visualizer: 'oscilloscope', strokeWidth: 3, audioContextFactory: () => audioPlayerFakeContext(0.75) },
    run: async ({ s, u }) => {
      await s.play();
      await new Promise((done) => setTimeout(done, 40));
      await u();
    },
    code: "\nawait s.play();\nawait new Promise((done) => setTimeout(done, 40));\nawait u();\n",
  },
);

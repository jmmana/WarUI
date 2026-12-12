import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F07',
  "Stereo split waveform",
  "Left and right channels drawn as two rows.",
  {
    props: { stereoChannels: true, peaks: { left: [0.1, 0.5], right: [0.9, 0.3, 0.2] } },
    run: async ({ s, u }) => {
      s.stereoChannels = false;
      await u();
    },
    code: "\ns.stereoChannels = false;\nawait u();\n",
  },
);

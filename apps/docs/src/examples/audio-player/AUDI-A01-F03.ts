import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F03',
  "Buffered ranges and loading spinner",
  "Shows how much is downloaded and a spinner while the player waits for data.",
  {
    props: {},
    run: async ({ s, F, u }) => {
      F.buffer([[0, 40]]);
      await u();
      F.emit('waiting');
      await u();
      F.emit('canplay');
      await u();
    },
    code: "\nF.buffer([[0, 40]]);\nawait u();\nF.emit('waiting');\nawait u();\nF.emit('canplay');\nawait u();\n",
  },
);

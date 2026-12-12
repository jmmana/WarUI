import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F07',
  "Precision cue points",
  "Fires an event once when the playhead passes a time.",
  {
    props: { cuePoints: [10, 20] },
    run: async ({ s, F }) => {
      F.tick(9);
      F.tick(11);
      F.tick(12);
      F.tick(25);
      F.tick(1);
      F.tick(11);
    },
    code: "F.tick(9);\nF.tick(11);\nF.tick(12);\nF.tick(25);\nF.tick(1);\nF.tick(11);",
  },
);

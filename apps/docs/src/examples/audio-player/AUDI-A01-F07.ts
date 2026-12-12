import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F07',
  "Elapsed, remaining and total time display",
  "The time button cycles between elapsed/total, elapsed/remaining and remaining only.",
  {
    props: {},
    run: async ({ s, F, u }) => {
      F.tick(65);
      await u();
      s.toggleTimeDisplayMode();
      await u();
      s.toggleTimeDisplayMode();
      await u();
    },
    code: "\nF.tick(65);\nawait u();\ns.toggleTimeDisplayMode();\nawait u();\ns.toggleTimeDisplayMode();\nawait u();\n",
  },
);

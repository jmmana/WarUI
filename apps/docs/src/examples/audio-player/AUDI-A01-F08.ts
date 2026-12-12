import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F08',
  "Loop modes and A-B segment loop",
  "Repeat none, one or all, or loop only a marked segment.",
  {
    props: {},
    run: async ({ s, F, u }) => {
      s.cycleLoop();
      await s.play();
      F.end();
      await u();
      s.setLoopSegment(30, 20);
      F.tick(31);
      s.clearLoopSegment();
      F.tick(31);
    },
    code: "\ns.cycleLoop();\nawait s.play();\nF.end();\nawait u();\ns.setLoopSegment(30, 20);\nF.tick(31);\ns.clearLoopSegment();\nF.tick(31);\n",
  },
);

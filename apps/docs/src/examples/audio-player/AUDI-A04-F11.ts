import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F11',
  "Clip range selection",
  "Trim handles with minimum and maximum clip length.",
  {
    props: { clipMode: true, minClipDuration: 2, maxClipDuration: 10 },
    run: async ({ s, F, u }) => {
      s.setClip(10, 20);
      s.setClip(10, 30);
      s.setClip(10, 10.5);
      s.setClip(10, 20);
      await s.play();
      F.tick(25);
      await u();
    },
    code: "\ns.setClip(10, 20);\ns.setClip(10, 30);\ns.setClip(10, 10.5);\ns.setClip(10, 20);\nawait s.play();\nF.tick(25);\nawait u();\n",
  },
);

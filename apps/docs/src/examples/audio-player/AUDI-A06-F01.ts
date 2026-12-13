import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F01',
  "Playback milestones and listen time",
  "Quartile events and a count of unique seconds listened.",
  {
    props: {},
    run: async ({ s, F, log, u }) => {
      await s.play();
      F.tick(1);
      F.tick(2);
      F.tick(2.5);
      F.tick(26);
      F.tick(80);
      const marks = log.all.filter((x) => x.name === 'war-milestone').map((x) => x.detail.percent);
      s.pause();
      await u();
    },
    code: "await s.play();\nF.tick(1);\nF.tick(2);\nF.tick(2.5);\nF.tick(26);\nF.tick(80);\nconst marks = log.all.filter((x) => x.name === 'war-milestone').map((x) => x.detail.percent);\ns.pause();\nawait u();",
  },
);

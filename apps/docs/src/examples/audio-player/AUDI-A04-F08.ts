import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F08',
  "Sleep timer with gentle fade-out",
  "Pauses after a time or at the end of the track, fading the volume.",
  {
    props: { showSleepTimer: true },
    run: async ({ s, F, u }) => {
      await s.play();
      s.setSleepTimer(0.01);
      await new Promise((done) => setTimeout(done, 60));
      await u();
      await s.play();
      s.setSleepTimer('end-of-track');
      F.end();
      await u();
      s.setSleepTimer(null);
    },
    code: "\nawait s.play();\ns.setSleepTimer(0.01);\nawait new Promise((done) => setTimeout(done, 60));\nawait u();\nawait s.play();\ns.setSleepTimer('end-of-track');\nF.end();\nawait u();\ns.setSleepTimer(null);\n",
  },
);

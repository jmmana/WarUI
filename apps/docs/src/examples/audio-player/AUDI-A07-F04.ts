import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A07-F04',
  "Polite status announcements",
  "Changes are announced without flooding the screen reader.",
  {
    props: {},
    run: async ({ s, log, u }) => {
      await s.play();
      await u();
      const before = log.n('war-announce');
      s.announceChanges = false;
      s.pause();
      await u();
    },
    code: "await s.play();\nawait u();\nconst before = log.n('war-announce');\ns.announceChanges = false;\ns.pause();\nawait u();",
  },
);

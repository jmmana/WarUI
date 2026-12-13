import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F07',
  "Chat voice-note preset",
  "A compact bubble that is marked unplayed until first played.",
  {
    props: { variant: 'compact', voiceNote: true, unplayed: true },
    run: async ({ s, u }) => {
      await s.play();
      await u();
      s.pause();
      await s.play();
    },
    code: "await s.play();\nawait u();\ns.pause();\nawait s.play();",
  },
);

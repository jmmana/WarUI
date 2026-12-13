import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F08',
  "Silence auto-skip",
  "Speeds through silence and reports the time saved.",
  {
    props: { skipSilence: true, silenceThresholdDb: -45 },
    run: async ({ s }) => {
      s.reportLevel(-60, 0.5);
      s.reportLevel(-10, 0.5);
      s.skipSilence = false;
      s.reportLevel(-60, 0.5);
    },
    code: "s.reportLevel(-60, 0.5);\ns.reportLevel(-10, 0.5);\ns.skipSilence = false;\ns.reportLevel(-60, 0.5);",
  },
);

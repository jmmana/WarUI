import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F04',
  "Locale-aware timecode and speed",
  "Digits and decimal separators follow the locale.",
  {
    props: { showSpeed: true },
    run: async ({ s, F, u }) => {
      F.tick(65);
      s.numberingSystem = 'arab';
      await u();
      s.numberingSystem = '';
      s.locale = 'de';
      await u();
    },
    code: "F.tick(65);\ns.numberingSystem = 'arab';\nawait u();\ns.numberingSystem = '';\ns.locale = 'de';\nawait u();",
  },
);

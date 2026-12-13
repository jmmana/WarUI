import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F09',
  "Runtime language and direction changes",
  "Switching language or direction keeps playback and position.",
  {
    props: {},
    run: async ({ s, F, u }) => {
      await s.play();
      F.tick(20);
      await u();
      s.setAttribute('dir', 'rtl');
      s.locale = 'ar';
      await u();
      s.removeAttribute('dir');
      s.locale = 'en';
      await u();
    },
    code: "await s.play();\nF.tick(20);\nawait u();\ns.setAttribute('dir', 'rtl');\ns.locale = 'ar';\nawait u();\ns.removeAttribute('dir');\ns.locale = 'en';\nawait u();",
  },
);

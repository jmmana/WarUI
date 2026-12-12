import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A07-F03',
  "Complete keyboard shortcut map",
  "Space, arrows, M, J, L, Home and End control the player.",
  {
    props: {},
    run: async ({ s, press }) => {
      await press('', ' ');
      await press('', 'k');
      await press('', 'l');
      await press('', 'j');
      await press('', 'ArrowRight');
      s.keyboardSeekStep = 10;
      await press('', 'ArrowLeft');
      await press('', 'End');
      await press('', 'Home');
      await press('', 'ArrowDown');
      await press('', 'm');
      await press('.track', 'ArrowRight');
    },
    code: "await press('', ' ');\nawait press('', 'k');\nawait press('', 'l');\nawait press('', 'j');\nawait press('', 'ArrowRight');\ns.keyboardSeekStep = 10;\nawait press('', 'ArrowLeft');\nawait press('', 'End');\nawait press('', 'Home');\nawait press('', 'ArrowDown');\nawait press('', 'm');\nawait press('.track', 'ArrowRight');",
  },
);

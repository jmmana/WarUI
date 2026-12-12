import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F09',
  "Autoplay policy handling with click-to-unmute",
  "When the browser blocks autoplay the player can fall back to muted playback with a prompt.",
  {
    props: { autoplayPolicy: 'muted-fallback' },
    run: async ({ s, F, u, click }) => {
      F.deny('NotAllowedError');
      await s.play();
      await u();
      await click('.unmute');
      s.pause();
      s.autoplayPolicy = 'strict';
      F.deny('NotAllowedError');
      await s.play();
    },
    code: "\nF.deny('NotAllowedError');\nawait s.play();\nawait u();\nawait click('.unmute');\ns.pause();\ns.autoplayPolicy = 'strict';\nF.deny('NotAllowedError');\nawait s.play();\n",
  },
);

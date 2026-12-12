import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F11',
  "Audio description track toggle",
  "Switches to a described version and keeps the position.",
  {
    props: { audioDescriptionSrc: 'ad.mp3' },
    run: async ({ s, F, u }) => {
      F.tick(50);
      s.toggleAudioDescription();
      await u();
      await u();
      s.toggleAudioDescription();
      await u();
      await u();
    },
    code: "\nF.tick(50);\ns.toggleAudioDescription();\nawait u();\nawait u();\ns.toggleAudioDescription();\nawait u();\nawait u();\n",
  },
);

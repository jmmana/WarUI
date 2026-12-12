import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F06',
  "Volume slider, mute and perceptual gain",
  "A volume slider with a logarithmic curve and a mute button.",
  {
    props: {},
    run: async ({ s, u, click }) => {
      s.setVolume(0.5);
      s.volumeCurve = 'linear';
      await u();
      await click('.mute-button');
      s.setVolume(0.8);
    },
    code: "\ns.setVolume(0.5);\ns.volumeCurve = 'linear';\nawait u();\nawait click('.mute-button');\ns.setVolume(0.8);\n",
  },
);

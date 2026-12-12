import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F08',
  "Peak and RMS loudness meter",
  "A badge with peak and RMS in dBFS that warns on clipping.",
  {
    props: { showLevelMeter: true },
    run: async ({ s, u }) => {
      s.setLevelSamples([0.5, -0.5]);
      await u();
      s.setLevelSamples([1, 0]);
      await u();
    },
    code: "\ns.setLevelSamples([0.5, -0.5]);\nawait u();\ns.setLevelSamples([1, 0]);\nawait u();\n",
  },
);

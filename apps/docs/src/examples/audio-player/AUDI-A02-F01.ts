import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F01',
  "Interactive amplitude waveform scrubber",
  "Bars, waveform or mirrored waveform drawn from peaks, coloured by progress.",
  {
    props: { peaks: [0.2, 0.8, 0.5, 1], visualizer: 'waveform' },
    run: async ({ s, F, u }) => {
      F.tick(50);
      await u();
      s.visualizer = 'mirror-waveform';
      s.barWidth = 5;
      await u();
    },
    code: "\nF.tick(50);\nawait u();\ns.visualizer = 'mirror-waveform';\ns.barWidth = 5;\nawait u();\n",
  },
);

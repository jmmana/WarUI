import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F11',
  "Waveform bar geometry",
  "Bar width, gap, radius and alignment.",
  {
    props: { peaks: [0.5, 1], barWidth: 4, barGap: 2, barRadius: 3 },
    run: async ({ s, u, qa }) => {
      const bars = qa('.wave rect');
      const centred = bars[0]!.getAttribute('y');
      s.barAlign = 'top';
      await u();
      s.barAlign = 'bottom';
      await u();
    },
    code: "const bars = qa('.wave rect');\nconst centred = bars[0]!.getAttribute('y');\ns.barAlign = 'top';\nawait u();\ns.barAlign = 'bottom';\nawait u();",
  },
);

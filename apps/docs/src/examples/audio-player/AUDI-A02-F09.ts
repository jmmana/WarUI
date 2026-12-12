import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F09',
  "Custom waveform colours",
  "Unplayed, played and hover colours come from CSS custom properties.",
  {
    props: { peaks: [0.5, 0.5] },
    run: async ({ s, F, u }) => {
      F.tick(50);
      await u();
    },
    code: "F.tick(50);\nawait u();",
  },
);

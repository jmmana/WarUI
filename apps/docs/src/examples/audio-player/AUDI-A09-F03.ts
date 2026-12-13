import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F03',
  "Bidirectional text isolation",
  "Titles and artists are isolated so mixed scripts do not reorder.",
  {
    props: { trackTitle: 'مرحبا Episode 1', artist: 'Ada' },
    run: async ({ s, u }) => {
      s.isolateBidi = false;
      await u();
    },
    code: "s.isolateBidi = false;\nawait u();",
  },
);

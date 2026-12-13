import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F11',
  "Skeleton loading state",
  "A busy placeholder instead of the controls.",
  {
    props: { loading: true },
    run: async ({ s, u }) => {
      s.loading = false;
      await u();
    },
    code: "s.loading = false;\nawait u();",
  },
);

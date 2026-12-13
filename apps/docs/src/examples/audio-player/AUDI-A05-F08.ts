import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F08',
  "Ambient artwork backdrop",
  "A blurred copy of the cover behind the card.",
  {
    props: { ambientBackdrop: true, artwork: 'cover.jpg' },
    run: async ({ s, u }) => {
      s.ambientBackdrop = false;
      await u();
    },
    code: "s.ambientBackdrop = false;\nawait u();",
  },
);

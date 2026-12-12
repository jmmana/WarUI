import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A07-F08',
  "Reduced-motion compliance",
  "Marquee, spin and live visualizers stop when motion is reduced.",
  {
    props: { marqueeTitle: true, spinArtwork: true, artwork: 'c.jpg', trackTitle: 'T', motion: 'reduce' },
    run: async ({ s, u }) => {
      await s.play();
      await u();
      s.motion = 'full';
      await u();
    },
    code: "await s.play();\nawait u();\ns.motion = 'full';\nawait u();",
  },
);

import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F04',
  "Title, artist, badge and marquee",
  "Metadata with bidi isolation and a marquee for long titles.",
  {
    props: { trackTitle: 'A very long episode title', artist: 'Ada', badge: 'NEW', marqueeTitle: true, motion: 'full' },
    run: async ({ s, u }) => {
      s.motion = 'reduce';
      await u();
    },
    code: "s.motion = 'reduce';\nawait u();",
  },
);

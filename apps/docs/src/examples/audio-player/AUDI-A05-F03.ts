import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F03',
  "Cover artwork with fallback and spin",
  "Shows the cover, a monogram fallback, shapes and optional spin.",
  {
    props: { artwork: 'cover.jpg', artworkAlt: 'Cover', artworkShape: 'circle', spinArtwork: true, motion: 'full', trackTitle: 'Night' },
    run: async ({ s, u, q }) => {
      const art = q('img.art');
      await s.play();
      await u();
      s.artwork = '';
      await u();
      s.motion = 'reduce';
      s.artwork = 'cover.jpg';
      await u();
    },
    code: "const art = q('img.art');\nawait s.play();\nawait u();\ns.artwork = '';\nawait u();\ns.motion = 'reduce';\ns.artwork = 'cover.jpg';\nawait u();",
  },
);

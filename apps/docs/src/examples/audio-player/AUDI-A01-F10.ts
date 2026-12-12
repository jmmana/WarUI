import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F10',
  "Preload strategies and lazy source loading",
  "Choose none, metadata or auto and delay loading until the player is needed.",
  {
    props: { lazyLoad: true, src: 'lazy.mp3', preload: 'none' },
    run: async ({ s, u }) => {
      await u();
      await s.play();
      s.preload = 'auto';
      await u();
    },
    code: "\nawait u();\nawait s.play();\ns.preload = 'auto';\nawait u();\n",
  },
);

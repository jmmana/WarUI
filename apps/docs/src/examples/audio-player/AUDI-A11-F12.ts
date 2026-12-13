import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F12',
  "Developer inspector warnings",
  "The inspector explains CORS and codec problems and disappears when fixed.",
  {
    props: { devInspector: true, src: 'https://cdn.example/x.mp3', visualizer: 'spectrum' },
    run: async ({ s, u }) => {
      await u();
      s.crossOrigin = 'anonymous';
      await u();
      s.devInspector = false;
      await u();
    },
    code: "await u();\ns.crossOrigin = 'anonymous';\nawait u();\ns.devInspector = false;\nawait u();",
  },
);

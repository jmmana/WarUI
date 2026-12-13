import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F12',
  "Developer audio inspector",
  "Lists CORS, codec and source problems while developing.",
  {
    props: { devInspector: true, src: 'https://cdn.example/x.mp3', visualizer: 'spectrum' },
    run: async ({ s, F, u }) => {
      F.accepts([]);
      s.sources = [{ src: 'a.flac', type: 'audio/flac' }];
      await u();
      s.src = '';
      s.sources = [];
      await u();
    },
    code: "F.accepts([]);\ns.sources = [{ src: 'a.flac', type: 'audio/flac' }];\nawait u();\ns.src = '';\ns.sources = [];\nawait u();",
  },
);

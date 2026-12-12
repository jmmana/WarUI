import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F06',
  "Source fallback and codec negotiation",
  "Picks a supported codec and falls back when a source fails.",
  {
    props: { src: '' },
    run: async ({ s, F, u }) => {
      F.accepts(['audio/ogg; codecs=opus', 'audio/mpeg']);
      s.sources = [{ src: 'a.opus', type: 'audio/ogg; codecs=opus' }, { src: 'a.mp3', type: 'audio/mpeg' }];
      await u();
      await u();
      F.fail(4);
      await u();
    },
    code: "\nF.accepts(['audio/ogg; codecs=opus', 'audio/mpeg']);\ns.sources = [{ src: 'a.opus', type: 'audio/ogg; codecs=opus' }, { src: 'a.mp3', type: 'audio/mpeg' }];\nawait u();\nawait u();\nF.fail(4);\nawait u();\n",
  },
);

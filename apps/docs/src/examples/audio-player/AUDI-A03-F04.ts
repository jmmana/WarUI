import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F04',
  "Transcript search with jump to match",
  "Full-text search that ignores case and accents.",
  {
    props: { showTranscript: true, cues: [{ start: 0, end: 5, text: 'Canción' }, { start: 5, end: 10, text: 'World' }] },
    run: async ({ s, u }) => {
      s.jumpToHit(0);
      await u();
      s.accentInsensitiveSearch = false;
    },
    code: "\ns.jumpToHit(0);\nawait u();\ns.accentInsensitiveSearch = false;\n",
  },
);

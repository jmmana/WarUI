import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F06',
  "Word-level read-along highlighting",
  "Highlights the word being spoken.",
  {
    props: { showTranscript: true, wordHighlight: true, cues: [{ start: 0, end: 4, text: 'Hello big world', words: [{ start: 0, end: 1, text: 'Hello' }, { start: 1, end: 2, text: 'big' }, { start: 2, end: 4, text: 'world' }] }] },
    run: async ({ s, F, u }) => {
      F.tick(1.5);
      await u();
      F.tick(3);
      await u();
    },
    code: "\nF.tick(1.5);\nawait u();\nF.tick(3);\nawait u();\n",
  },
);

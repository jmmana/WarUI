import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F05',
  "Single-line caption bar",
  "Shows the current cue as a caption under the controls.",
  {
    props: { showCaptions: true, cues: [{ start: 0, end: 5, text: 'Hello' }, { start: 5, end: 10, text: 'World' }] },
    run: async ({ s, F, u }) => {
      F.tick(1);
      await u();
      F.tick(7);
      await u();
      s.showCaptions = false;
      await u();
    },
    code: "\nF.tick(1);\nawait u();\nF.tick(7);\nawait u();\ns.showCaptions = false;\nawait u();\n",
  },
);

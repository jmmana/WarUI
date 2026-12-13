import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A07-F02',
  "Slider timeline with spoken value text",
  "The scrubber is a slider that speaks minutes and seconds.",
  {
    props: {},
    run: async ({ s, F, u, q }) => {
      F.tick(65);
      await u();
      const track = q('.track');
    },
    code: "F.tick(65);\nawait u();\nconst track = q('.track');",
  },
);

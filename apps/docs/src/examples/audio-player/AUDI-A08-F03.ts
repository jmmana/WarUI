import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F03',
  "CSS shadow parts",
  "Every piece can be styled from outside with ::part().",
  {
    props: { showSkipButtons: true, artwork: 'c.jpg' },
    run: async ({ s }) => {

    },
    code: "",
  },
);

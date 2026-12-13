import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F04',
  "Angular component",
  "A standalone component with signal inputs and outputs.",
  {
    props: {},
    run: async ({ s, wrapper }) => {
      const angular = wrapper('angular');
    },
    code: "const angular = wrapper('angular');",
  },
);

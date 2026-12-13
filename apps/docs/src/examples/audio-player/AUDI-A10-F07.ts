import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F07',
  "Blazor component",
  "Parameters and event callbacks mirror the element.",
  {
    props: {},
    run: async ({ s, wrapper }) => {
      const blazor = wrapper('blazor');
    },
    code: "const blazor = wrapper('blazor');",
  },
);

import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F06',
  "Vue component",
  "A component that emits typed events for v-model style bindings.",
  {
    props: {},
    run: async ({ s, wrapper }) => {
      const vue = wrapper('vue');
    },
    code: "const vue = wrapper('vue');",
  },
);

import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F02',
  "React component",
  "A typed forwardRef component with event props.",
  {
    props: {},
    run: async ({ s, wrapper }) => {
      const react = wrapper('react');
    },
    code: "const react = wrapper('react');",
  },
);

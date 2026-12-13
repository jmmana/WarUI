import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F10',
  "Shadow DOM style encapsulation",
  "Styles live in the shadow root as constructable stylesheets.",
  {
    props: {},
    run: async ({ s }) => {
      const root = s.shadowRoot!;
    },
    code: "const root = s.shadowRoot!;",
  },
);

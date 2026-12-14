import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F03',
  "React slot projection",
  "Action and metadata slots are projected from React children.",
  {
    props: {},
    run: async ({ s, wrapper }) => {
      const react = wrapper('react');
      for (const slot of ['actions-start', 'actions-end', 'metadata-extra']) {
      }
    },
    code: "const react = wrapper('react');\nfor (const slot of ['actions-start', 'actions-end', 'metadata-extra']) {\n}",
  },
);

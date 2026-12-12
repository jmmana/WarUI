import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F02',
  "Floating mini-player with expand and dismiss",
  "A docked bar that expands into the full player or closes.",
  {
    props: { variant: 'floating', expanded: false, dismissible: true },
    run: async ({ s, click }) => {
      await click('.expand-button');
      await click('.dismiss-button');
    },
    code: "await click('.expand-button');\nawait click('.dismiss-button');",
  },
);

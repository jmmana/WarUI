import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A07-F05',
  "Dynamic labels and pressed states",
  "Buttons name their action and expose their state.",
  {
    props: {},
    run: async ({ s, u, click }) => {
      await click('.play-button');
      s.messages = { pause: 'Detener un momento' };
      await u();
      s.messages = null;
      s.locale = 'es';
      await u();
    },
    code: "await click('.play-button');\ns.messages = { pause: 'Detener un momento' };\nawait u();\ns.messages = null;\ns.locale = 'es';\nawait u();",
  },
);

import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F04',
  "Skip backward and forward buttons",
  "Skip buttons with configurable intervals (15 and 30 seconds by default).",
  {
    props: { showSkipButtons: true },
    run: async ({ s, F, click }) => {
      F.tick(50);
      await click('.skip-forward-button');
      await click('.skip-back-button');
      s.skipBackwardSeconds = 5;
      s.skipBackward();
      s.skipBackward(1000);
    },
    code: "\nF.tick(50);\nawait click('.skip-forward-button');\nawait click('.skip-back-button');\ns.skipBackwardSeconds = 5;\ns.skipBackward();\ns.skipBackward(1000);\n",
  },
);

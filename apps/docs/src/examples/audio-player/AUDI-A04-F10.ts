import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F10',
  "Track error recovery with retry",
  "Retries with a refreshed source, then shows an error with a retry button.",
  {
    props: { autoRetryCount: 1 },
    run: async ({ s, F, u, click }) => {
      s.onRefreshSource = () => 'fresh.mp3';
      F.fail(2);
      await new Promise((done) => setTimeout(done, 20));
      await u();
      F.fail(2, 'Network down');
      await u();
      const before = F.loads;
      await click('.error button');
      await u();
    },
    code: "\ns.onRefreshSource = () => 'fresh.mp3';\nF.fail(2);\nawait new Promise((done) => setTimeout(done, 20));\nawait u();\nF.fail(2, 'Network down');\nawait u();\nconst before = F.loads;\nawait click('.error button');\nawait u();\n",
  },
);

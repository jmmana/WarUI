import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F06',
  "Fault-tolerant errors with exponential backoff",
  "Retries with growing delays, then shows an error with a retry action.",
  {
    props: { autoRetryCount: 2 },
    run: async ({ s, F, u, click }) => {
      const Player = customElements.get('war-audio-player') as unknown as { retryDelay: (n: number) => number };
      F.fail(2);
      await new Promise((done) => setTimeout(done, 10));
      F.fail(2);
      await new Promise((done) => setTimeout(done, 10));
      F.fail(2, 'Gave up');
      await u();
      await click('.error button');
    },
    code: "const Player = customElements.get('war-audio-player') as unknown as { retryDelay: (n: number) => number };\nF.fail(2);\nawait new Promise((done) => setTimeout(done, 10));\nF.fail(2);\nawait new Promise((done) => setTimeout(done, 10));\nF.fail(2, 'Gave up');\nawait u();\nawait click('.error button');",
  },
);

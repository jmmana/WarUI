import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F09',
  'Data adapters',
  'Adapt any scoring library and breach service through two properties.',
  {
    attributes: [
      ['strength-meter', true],
      ['revealable', true],
    ],
    properties: {
      estimator: (value) => {
        const library = { guessesLog10: value.length / 1.5 };
        return {
          score: library.guessesLog10 / 3,
          bits: library.guessesLog10 * 3.32,
        };
      },
      breachCheck: (value) =>
        Promise.resolve({ count: value === 'leaked-sample' ? 12 : 0 }).then(
          ({ count }) => count > 0,
        ),
    },
    sample: 'leaked-sample',
  },
);

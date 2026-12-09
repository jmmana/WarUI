import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F02',
  'Pluggable strength estimator',
  'Assign the estimator property; here every five characters add one point.',
  {
    attributes: [['strength-meter', true]],
    properties: {
      estimator: (value) => ({
        score: Math.floor(value.length / 5),
        bits: value.length * 4,
      }),
    },
    sample: 'abcdefghij',
  },
);

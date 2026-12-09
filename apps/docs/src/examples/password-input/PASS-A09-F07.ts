import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F07',
  'Error boundaries and recovery',
  'A throwing estimator falls back and a failing breach service is reported.',
  {
    attributes: [['strength-meter', true]],
    properties: {
      estimator: () => {
        throw new Error('estimator down');
      },
      breachCheck: () => Promise.reject(new Error('offline')),
    },
    sample: 'sunshine7',
  },
);

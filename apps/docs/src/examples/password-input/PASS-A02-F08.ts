import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F08',
  'Personal data check',
  'The value may not contain parts of the name or email you pass.',
  {
    attributes: [
      ['show-rules', true],
      ['personal-data', 'Dana Rivers, dana@example.com'],
      ['revealable', true],
    ],
    sample: 'rivers2026',
  },
);

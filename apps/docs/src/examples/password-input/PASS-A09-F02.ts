import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F02',
  'Large data sets',
  'A blocklist Set of 100000 entries is looked up in constant time.',
  {
    attributes: [
      ['show-rules', true],
      ['check-common', true],
      ['revealable', true],
    ],
    properties: {
      blocklist: new Set(
        Array.from({ length: 100_000 }, (_, index) => `blocked-${index}`),
      ),
    },
    sample: 'blocked-99999',
  },
);

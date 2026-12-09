import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F03',
  'Privacy: no upload, no tracking',
  'Signing makes no network request; counts stay on the page.',
  {
    setup: ({ s, log, button }) => {
      button('Sign and count requests', () => {
        const before = performance.getEntriesByType('resource').length;
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
        log(
          `new requests: ${performance.getEntriesByType('resource').length - before}`,
        );
      });
    },
    code: "button('Sign and count requests', () => { const before = performance.getEntriesByType('resource').length; s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); log(`new requests: ${performance.getEntriesByType('resource').length - before}`); });",
  },
);

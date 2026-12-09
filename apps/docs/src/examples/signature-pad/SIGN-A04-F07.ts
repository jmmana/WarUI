import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F07',
  'Review before submit',
  'Review the signature, then accept it or sign again.',
  {
    attributes: [
      ['review', true],
      ['signer', 'Ada'],
    ],
    setup: ({ s }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
    },
    code: 's.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);',
  },
);

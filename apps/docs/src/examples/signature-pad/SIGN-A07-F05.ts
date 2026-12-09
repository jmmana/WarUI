import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F05',
  'Data as text alternative',
  'The content of the signature pad is also available as a list of text.',
  {
    attributes: [['text-alternative', 'visible']],
    setup: async ({ s, log, button }) => {
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
      button('Describe', async () => {
        await s.updateComplete;
        log(s.describe());
      });
    },
    code: "button('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Describe', async () => { await s.updateComplete; log(s.describe()); });",
  },
);

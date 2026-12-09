import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F12',
  'Descriptions of change over time',
  'describeChanges() says what changed since the previous step.',
  {
    setup: async ({ s, log, button }) => {
      button('Sign', async () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
        await s.updateComplete;
        log(s.describeChanges());
      });
    },
    code: "button('Sign', async () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); await s.updateComplete; log(s.describeChanges()); });",
  },
);

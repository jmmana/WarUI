import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F01',
  'Rendering cost and frame budget',
  'getDiagnostics() reports the time of the last render against a budget.',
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
        log(JSON.stringify(s.getDiagnostics()));
      });
    },
    code: "button('Sign', async () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); await s.updateComplete; log(JSON.stringify(s.getDiagnostics())); });",
  },
);

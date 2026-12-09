import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F12',
  'Metadata and integrity',
  'metadata() gives timing, device type and a SHA-256 of the strokes.',
  {
    setup: async ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('Metadata', async () => log(JSON.stringify(await s.metadata())));
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Metadata', async () => log(JSON.stringify(await s.metadata())));",
  },
);

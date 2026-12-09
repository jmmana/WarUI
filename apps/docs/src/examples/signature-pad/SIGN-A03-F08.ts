import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F08',
  'File size and compression',
  'Scale, format and trimming control the size, estimated before upload.',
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
      button('Estimate sizes', async () => {
        for (const [scale, trim] of [
          [1, false],
          [1, true],
          [3, true],
        ] as const) {
          const blob = await s.toBlob('image/svg+xml', { scale, trim });
          log(`scale ${scale} trim ${trim}: ${blob.size} bytes`);
        }
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Estimate sizes', async () => { for (const [scale, trim] of [[1, false], [1, true], [3, true]] as const) { const blob = await s.toBlob('image/svg+xml', { scale, trim }); log(`scale ${scale} trim ${trim}: ${blob.size} bytes`); } });",
  },
);

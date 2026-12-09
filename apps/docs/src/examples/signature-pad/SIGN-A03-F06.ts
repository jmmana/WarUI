import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F06',
  'Embedding in PDF and documents',
  'placement() and a data URL give a document builder the image and its position.',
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
      button('For a document', async () => {
        const image = await s.toDataURL('image/svg+xml', { trim: true });
        log(JSON.stringify({ ...s.placement(), image: image.slice(0, 40) }));
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('For a document', async () => { const image = await s.toDataURL('image/svg+xml', { trim: true }); log(JSON.stringify({ ...s.placement(), image: image.slice(0, 40) })); });",
  },
);

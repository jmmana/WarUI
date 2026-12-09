import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F07',
  'Date, name and context stamping',
  'Signer, date and location can be written under the ink in exports.',
  {
    attributes: [
      ['signer', 'Ada Lovelace'],
      ['signed-at', '2026-03-01T10:00:00Z'],
      ['location', 'London'],
      ['pen-color', '#111827'],
    ],
    setup: async ({ s, stage, button, el }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      const image = el('img', '', {
        alt: 'Export',
        width: '300',
      }) as HTMLImageElement;
      stage.append(image);
      button('Stamped export', async () => {
        image.src = await s.toDataURL('image/svg+xml', {
          trim: true,
          stamp: true,
        });
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nconst image = el('img', '', { alt: 'Export', width: '300' }) as HTMLImageElement;\nstage.append(image);\nbutton('Stamped export', async () => { image.src = await s.toDataURL('image/svg+xml', { trim: true, stamp: true }); });",
  },
);

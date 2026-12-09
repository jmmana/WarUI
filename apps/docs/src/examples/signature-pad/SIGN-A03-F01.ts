import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F01',
  'Export as PNG and JPEG',
  'toDataURL gives PNG or JPEG, drawn in the browser.',
  {
    setup: async ({ s, stage, log, button, el }) => {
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
      for (const type of ['image/png', 'image/jpeg'] as const)
        button(type, async () => {
          const url = await s.toDataURL(type, { trim: true });
          image.src = url;
          log(url.slice(0, 40));
        });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nconst image = el('img', '', { alt: 'Export', width: '300' }) as HTMLImageElement;\nstage.append(image);\nfor (const type of ['image/png', 'image/jpeg'] as const) button(type, async () => { const url = await s.toDataURL(type, { trim: true }); image.src = url; log(url.slice(0, 40)); });",
  },
);

import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F09',
  'Download and share actions',
  'Download, copy or share the signature without any server.',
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
      button('Download SVG', () => s.download('signature.svg'));
      button('Copy SVG', async () => {
        await navigator.clipboard?.writeText(s.toSVG()).catch(() => {});
        log('copied');
      });
      button('Share', async () => {
        const file = new File(
          [await s.toBlob('image/svg+xml')],
          'signature.svg',
          { type: 'image/svg+xml' },
        );
        if (navigator.canShare?.({ files: [file] }))
          await navigator.share({ files: [file] }).catch(() => {});
        else log('This browser cannot share files; use download.');
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Download SVG', () => s.download('signature.svg'));\nbutton('Copy SVG', async () => { await navigator.clipboard?.writeText(s.toSVG()).catch(() => {}); log('copied'); });\nbutton('Share', async () => { const file = new File([await s.toBlob('image/svg+xml')], 'signature.svg', { type: 'image/svg+xml' }); if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }).catch(() => {}); else log('This browser cannot share files; use download.'); });",
  },
);

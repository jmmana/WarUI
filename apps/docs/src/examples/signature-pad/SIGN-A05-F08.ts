import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F08',
  'Server hand-off helpers',
  'A blob, a data URL and a form data entry, ready to upload.',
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
      button('Payloads', async () => {
        const blob = await s.toBlob('image/svg+xml');
        const data = new FormData();
        data.append('signature', blob, 'signature.svg');
        log(`blob ${blob.size} bytes`);
        log((await s.toDataURL('image/svg+xml')).slice(0, 40));
        log(`form entry ${(data.get('signature') as File).name}`);
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Payloads', async () => { const blob = await s.toBlob('image/svg+xml'); const data = new FormData(); data.append('signature', blob, 'signature.svg'); log(`blob ${blob.size} bytes`); log((await s.toDataURL('image/svg+xml')).slice(0, 40)); log(`form entry ${(data.get('signature') as File).name}`); });",
  },
);

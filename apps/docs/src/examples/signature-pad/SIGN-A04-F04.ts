import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F04',
  'Read-only and signed state',
  'A completed signature is read only and shows who signed and when.',
  {
    attributes: [
      ['signer', 'Ada Lovelace'],
      ['signed-at', '2026-03-01T10:00:00Z'],
    ],
    setup: ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      s.readonly = true;
      button('Try to clear', () => log(`cleared: ${s.clear()}`));
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\ns.readonly = true;\nbutton('Try to clear', () => log(`cleared: ${s.clear()}`));",
  },
);

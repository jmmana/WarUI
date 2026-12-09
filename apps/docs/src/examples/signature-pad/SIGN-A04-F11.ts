import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F11',
  'Expiry and re-signing',
  'A signature past expires-at asks for a new one.',
  {
    setup: ({ s, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('Expire it', () => {
        s.expiresAt = '2020-01-01';
      });
      button('Still valid', () => {
        s.expiresAt = '2099-01-01';
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Expire it', () => { s.expiresAt = '2020-01-01'; });\nbutton('Still valid', () => { s.expiresAt = '2099-01-01'; });",
  },
);

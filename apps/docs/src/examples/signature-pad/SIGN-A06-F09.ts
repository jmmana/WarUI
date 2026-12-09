import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F09',
  'Left-to-right and right-to-left signing',
  'Guides and toolbar mirror in right-to-left; the ink is not mirrored.',
  {
    attributes: [['signature-line', true]],
    setup: ({ s, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('RTL', () => {
        s.dir = 'rtl';
        s.locale = 'ar';
      });
      button('LTR', () => {
        s.dir = 'ltr';
        s.locale = 'en';
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('RTL', () => { s.dir = 'rtl'; s.locale = 'ar'; });\nbutton('LTR', () => { s.dir = 'ltr'; s.locale = 'en'; });",
  },
);

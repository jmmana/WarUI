import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F01',
  'Plain JavaScript usage',
  'A standard element with properties, events and methods.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', () => log('war-change'));
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
    },
    code: "s.addEventListener('war-change', () => log('war-change'));\nbutton('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });",
  },
);

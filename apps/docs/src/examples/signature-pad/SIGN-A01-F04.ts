import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F04',
  'Velocity-based line width',
  'With velocity, slow lines are thick and fast lines thin.',
  {
    attributes: [
      ['velocity', true],
      ['max-width', '9'],
    ],
    setup: ({ s, button }) => {
      button('Slow', () => {
        s.addStroke([
          [40, 60, 0.5, 0],
          [140, 60, 0.5, 800],
          [240, 60, 0.5, 1600],
        ]);
      });
      button('Fast', () => {
        s.addStroke([
          [40, 130, 0.5, 0],
          [240, 130, 0.5, 40],
          [440, 130, 0.5, 80],
        ]);
      });
    },
    code: "button('Slow', () => { s.addStroke([[40, 60, 0.5, 0], [140, 60, 0.5, 800], [240, 60, 0.5, 1600]]); });\nbutton('Fast', () => { s.addStroke([[40, 130, 0.5, 0], [240, 130, 0.5, 40], [440, 130, 0.5, 80]]); });",
  },
);

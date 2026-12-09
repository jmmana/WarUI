import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F03',
  'Stroke smoothing',
  'smoothing bends the line through the points; zero keeps raw segments.',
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
      button('No smoothing', () => {
        s.smoothing = 0;
      });
      button('Full smoothing', () => {
        s.smoothing = 1;
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('No smoothing', () => { s.smoothing = 0; });\nbutton('Full smoothing', () => { s.smoothing = 1; });",
  },
);

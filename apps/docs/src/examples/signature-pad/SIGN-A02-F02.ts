import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F02',
  'High-resolution rendering',
  'Ink is vector, so it stays sharp when zoomed; exports take a scale.',
  {
    setup: ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('Export at 3x', () => log(s.toSVG({ scale: 3 }).slice(0, 90)));
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Export at 3x', () => log(s.toSVG({ scale: 3 }).slice(0, 90)));",
  },
);

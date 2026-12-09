import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F11',
  'Cropping and trimming to ink',
  'Export trimmed to the ink with padding.',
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
      button('Trimmed size', () => log(JSON.stringify(s.placement(10))));
      button('Trimmed SVG', () => log(s.toSVG({ trim: true }).slice(0, 110)));
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Trimmed size', () => log(JSON.stringify(s.placement(10))));\nbutton('Trimmed SVG', () => log(s.toSVG({ trim: true }).slice(0, 110)));",
  },
);

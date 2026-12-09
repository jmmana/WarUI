import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F02',
  'Export as SVG',
  'toSVG returns vector paths with colour and width.',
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
      button('SVG', () => log(s.toSVG({ trim: true }).slice(0, 300)));
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('SVG', () => log(s.toSVG({ trim: true }).slice(0, 300)));",
  },
);

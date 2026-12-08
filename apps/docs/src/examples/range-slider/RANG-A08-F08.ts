import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F08',
  'Colour scales and categorical palettes',
  'A named palette colours the segments.',
  {
    attributes: [
      ['label', 'Scale'],
      ['value', '[25,50,75]'],
    ],
    setup: ({ s, button }) => {
      for (const palette of ['blues', 'orange-blue'] as const)
        button(palette, () => {
          s.palette = palette;
        });
    },
    code: "for (const palette of ['blues', 'orange-blue'] as const) button(palette, () => { s.palette = palette; });",
  },
);

import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F04',
  'Density and size scales',
  'Density and size scales change spacing and dimensions.',
  {
    setup: ({ s, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          s.density = density;
        });
      for (const size of ['sm', 'lg'] as const)
        button(size, () => {
          s.size = size;
        });
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious'] as const) button(density, () => { s.density = density; });\nfor (const size of ['sm', 'lg'] as const) button(size, () => { s.size = size; });",
  },
);

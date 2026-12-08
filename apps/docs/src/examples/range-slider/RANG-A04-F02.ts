import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F02',
  'Sizes and densities',
  'Size and density change thumb, rail and spacing.',
  {
    setup: ({ s, button }) => {
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => {
          s.size = size;
        });
      for (const density of ['compact', 'spacious'] as const)
        button(density, () => {
          s.density = density;
        });
    },
    code: "for (const size of ['sm', 'md', 'lg'] as const) button(size, () => { s.size = size; });\nfor (const density of ['compact', 'spacious'] as const) button(density, () => { s.density = density; });",
  },
);

import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F04',
  'Density and size scales',
  'Offers compact, comfortable and spacious density and small, medium and large sizes that change spacing and font size while keeping touch targets safe. Density can be inherited from the page.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const d of ['compact', 'comfortable', 'spacious'] as const)
        button(d, () => {
          s.density = d;
          log('density ' + d);
        });
      for (const z of ['sm', 'md', 'lg'] as const)
        button(`size ${z}`, () => {
          s.size = z;
        });
    },
    code: "for (const d of ['compact', 'comfortable', 'spacious'] as const) button(d, () => { s.density = d; log('density ' + d); });\nfor (const z of ['sm', 'md', 'lg'] as const) button(`size ${z}`, () => { s.size = z; });",
  },
);

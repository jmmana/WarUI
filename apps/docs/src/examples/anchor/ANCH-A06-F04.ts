import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F04',
  'Density and size scales',
  'density and size set the row height.',
  {
    setup: ({ d, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          d.density = density;
        });
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => {
          d.size = size;
        });
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious'] as const)\n  button(density, () => { d.density = density; });\nfor (const size of ['sm', 'md', 'lg'] as const)\n  button(size, () => { d.size = size; });",
  },
);

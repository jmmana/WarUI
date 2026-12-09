import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F04',
  'Density and size scales',
  'Density and size scales change spacing and text.',
  {
    setup: ({ s, button }) => {
      for (const density of ['compact', 'spacious'] as const)
        button(density, () => {
          s.density = density;
        });
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => {
          s.size = size;
        });
    },
    code: "for (const density of ['compact', 'spacious'] as const) button(density, () => { s.density = density; });\nfor (const size of ['sm', 'md', 'lg'] as const) button(size, () => { s.size = size; });",
  },
);

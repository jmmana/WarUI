import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F04',
  'Density and size scales',
  'Density and size scales change spacing and font while keeping targets usable.',
  {
    setup: ({ s, button, show }) => {
      show();
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => (s.density = density));
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => (s.size = size));
    },
    code: "show();\nfor (const density of ['compact', 'comfortable', 'spacious'] as const) button(density, () => (s.density = density));\nfor (const size of ['sm', 'md', 'lg'] as const) button(size, () => (s.size = size));",
  },
);

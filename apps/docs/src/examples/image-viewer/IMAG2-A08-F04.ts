import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A08-F04',
  'Density and size scales',
  'density and size change spacing and text.',
  {
    setup: ({ s, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          s.density = density;
        });
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => {
          s.size = size;
        });
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious'] as const) button(density, () => { s.density = density; });\nfor (const size of ['sm', 'md', 'lg'] as const) button(size, () => { s.size = size; });",
  },
);

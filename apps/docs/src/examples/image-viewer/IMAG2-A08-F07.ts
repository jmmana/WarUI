import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A08-F07',
  'Brand theming kit',
  'brand derives the colours from one value.',
  {
    setup: ({ s, button }) => {
      for (const colour of ['#7c3aed', '#0f766e', '#be123c'])
        button(colour, () => {
          s.brand = colour;
        });
      button('No brand', () => {
        s.brand = '';
      });
    },
    code: "for (const colour of ['#7c3aed', '#0f766e', '#be123c']) button(colour, () => { s.brand = colour; });\nbutton('No brand', () => { s.brand = ''; });",
  },
);

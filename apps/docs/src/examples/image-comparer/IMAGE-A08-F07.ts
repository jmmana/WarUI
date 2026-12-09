import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A08-F07',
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

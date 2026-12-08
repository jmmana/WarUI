import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F08',
  'Colour scales and categorical palettes',
  'A categorical palette colours each group.',
  {
    attributes: [
      ['label', 'Palette'],
      ['group-field', 'family'],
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

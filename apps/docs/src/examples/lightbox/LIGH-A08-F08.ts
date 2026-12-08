import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F08',
  'Colour scales and categorical palettes',
  'A palette colours thumbnails by group.',
  {
    attributes: [
      ['mode', 'dock'],
      ['thumbnails', true],
    ],
    setup: ({ s, button }) => {
      s.items = s.items.map((item, i) => ({
        ...item,
        category: i % 2 ? 'b' : 'a',
      }));
      s.items = s.items.map((item) => ({
        ...item,
        group: String(item['category']),
      }));
      for (const palette of ['blues', 'orange-blue'] as const)
        button(palette, () => {
          s.palette = palette;
          s.open();
        });
    },
    code: "s.items = s.items.map((item, i) => ({ ...item, category: i % 2 ? 'b' : 'a' }));\ns.items = s.items.map((item) => ({ ...item, group: String(item['category']) }));\nfor (const palette of ['blues', 'orange-blue'] as const) button(palette, () => { s.palette = palette; s.open(); });",
  },
);

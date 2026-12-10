import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F07',
  'Masonry layout',
  'masonry packs cells of different heights into columns; tab order stays the document order.',
  {
    attributes: [['masonry', '']],
    setup: async ({ s, button }) => {
      await s.updateComplete;
      s.replaceChildren();
      s.columns = 3;
      s.items = Array.from({ length: 9 }, (_, i) => ({
        id: i + 1,
        text: `Card ${i + 1}${' with more text'.repeat((i * 5) % 4)}`,
        span: 1,
      }));
      button('Masonry on/off', () => {
        s.masonry = !s.masonry;
      });
    },
    code: 's.masonry = true; // one-pixel rows, each cell spans its height',
  },
);

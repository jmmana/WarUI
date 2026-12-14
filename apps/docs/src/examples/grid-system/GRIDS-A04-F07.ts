import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F07',
  'Lazy and virtual cells',
  'virtual lets the browser skip rendering of cells outside the viewport while their size and focus are kept.',
  {
    attributes: [['virtual', '']],
    setup: async ({ s, log, button }) => {
      await s.updateComplete;
      s.replaceChildren();
      s.columns = 6;
      s.items = Array.from({ length: 2000 }, (_, i) => ({
        id: i + 1,
        text: `Cell ${i + 1}`,
        span: 1,
      }));
      log(`${s.items.length} cells, virtual=${s.virtual}`);
      button('Toggle virtual', () => {
        s.virtual = !s.virtual;
        log(`virtual=${s.virtual}`);
      });
    },
    code: 's.virtual = true; // content-visibility: auto on every cell',
  },
);

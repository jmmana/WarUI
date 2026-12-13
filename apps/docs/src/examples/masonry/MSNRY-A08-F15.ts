import { warMasonryExample } from '../../lib/masonry-example.js';
import { findOverlaps, columnSpread } from '@warlockcode/warui';

export default warMasonryExample(
  'MSNRY-A08-F15',
  'Framework-agnostic testing utilities',
  'findOverlaps and columnSpread check a layout from its geometry in any test runner.',
  {
    attributes: [],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const boxes = [1, 2, 3, 4, 5]
        .map((k) => s.getItemGeometry(k))
        .filter(Boolean)
        .map((g) => ({
          key: g.key,
          x: g.x,
          y: g.y,
          width: g.width,
          height: g.height,
        }));
      log(
        `overlaps: ${findOverlaps(boxes).length}, spread ${Math.round(columnSpread(s.getColumnHeights()))}`,
      );
    },
    code: 'await s.updateComplete;\ns.layout();\nconst boxes = [1, 2, 3, 4, 5].map((k) => s.getItemGeometry(k)).filter(Boolean).map((g) => ({ key: g.key, x: g.x, y: g.y, width: g.width, height: g.height }));\nlog(`overlaps: ${findOverlaps(boxes).length}, spread ${Math.round(columnSpread(s.getColumnHeights()))}`);',
  },
);

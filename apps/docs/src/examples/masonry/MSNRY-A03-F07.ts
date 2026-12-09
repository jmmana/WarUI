import { warMasonryExample, slider } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F07',
  'Aspect-ratio preserving items',
  'Items can declare a preferred aspect ratio; the masonry measures and packs them while honouring that ratio, useful for image-heavy galleries.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      for (const [i, ratio] of [
        [0, 1],
        [1, 1.5],
        [2, 0.75],
        [3, 2],
      ] as const) {
        const card = s.children[i] as HTMLElement;
        card.style.minBlockSize = '0';
        card.dataset.aspectRatio = String(ratio);
      }
      s.layout();
      log('cards 1 to 4 keep their aspect ratios (1, 1.5, 0.75, 2)');
      slider(demo, 'Columns', 1, 5, 3, (n) => {
        s.columns = n;
        s.layout();
        const g = s.getItemGeometry(2)!;
        log(`card 2: ${Math.round(g.width)} x ${Math.round(g.height)}`);
      });
    },
    code: "await s.updateComplete;\nfor (const [i, ratio] of [[0, 1], [1, 1.5], [2, 0.75], [3, 2]] as const) {\n  const card = s.children[i] as HTMLElement;\n  card.style.minBlockSize = '0';\n  card.dataset.aspectRatio = String(ratio);\n}\ns.layout();\nlog('cards 1 to 4 keep their aspect ratios (1, 1.5, 0.75, 2)');\nslider(demo, 'Columns', 1, 5, 3, (n) => { s.columns = n; s.layout(); const g = s.getItemGeometry(2)!; log(`card 2: ${Math.round(g.width)} x ${Math.round(g.height)}`); });",
  },
);

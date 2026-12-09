import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F12',
  'Aspect ratio cells',
  'Gives cells a fixed aspect ratio such as square or 16:9 for galleries. Content is fitted.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      s.columns = 4;
      for (const r of [1, 1.5, 0.75, 0])
        button(r ? `ratio ${r}` : 'none', () => {
          s.aspectRatio = r;
          log(
            r
              ? `ratio ${r}: ${s.getMeasurements()[0]!.width} x ${s.getMeasurements()[0]!.height}`
              : 'content decides',
          );
        });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\ns.columns = 4;\nfor (const r of [1, 1.5, 0.75, 0]) button(r ? `ratio ${r}` : 'none', () => { s.aspectRatio = r; log(r ? `ratio ${r}: ${s.getMeasurements()[0]!.width} x ${s.getMeasurements()[0]!.height}` : 'content decides'); });",
  },
);

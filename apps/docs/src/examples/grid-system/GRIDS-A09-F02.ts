import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F02',
  'Large data sets',
  'Handles very large the rows, columns and breakpoints by aggregating, sampling or windowing, keeping interaction and accessibility correct and showing what is hidden. The method can be chosen.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Add 500 items', async () => {
        const t = performance.now();
        s.items = Array.from({ length: 500 }, (_, i) => ({
          id: i,
          text: `Cell ${i}`,
          span: 1,
        }));
        await s.updateComplete;
        log(`500 items drawn in ${Math.round(performance.now() - t)} ms`);
      });
    },
    code: "button('Add 500 items', async () => { const t = performance.now(); s.items = Array.from({ length: 500 }, (_, i) => ({ id: i, text: `Cell ${i}`, span: 1 })); await s.updateComplete; log(`500 items drawn in ${Math.round(performance.now() - t)} ms`); });",
  },
);

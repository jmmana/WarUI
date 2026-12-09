import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A05-F12',
  'Custom comparison functions',
  'comparator replaces the built-in comparison with your own.',
  {
    setup: async ({ s, log, button }) => {
      s.comparator = () => ({
        score: 42,
        changed: 58,
        total: 100,
        passed: false,
        meanDelta: 0,
        maxDelta: 0,
        regions: [{ x: 20, y: 20, width: 40, height: 30 }],
      });
      button('Compare', async () => {
        const r = await s.compare();
        if (r)
          log(
            `${r.score}% similar, ${r.changed} pixels, ${r.regions.length} region(s), passed ${r.passed}`,
          );
      });
    },
    code: "s.comparator = () => ({ score: 42, changed: 58, total: 100, passed: false, meanDelta: 0, maxDelta: 0, regions: [{ x: 20, y: 20, width: 40, height: 30 }] });\nbutton('Compare', async () => { const r = await s.compare(); if (r) log(`${r.score}% similar, ${r.changed} pixels, ${r.regions.length} region(s), passed ${r.passed}`); });",
  },
);

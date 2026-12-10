import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F14',
  title: 'Deterministic SSR output and stable IDs',
  description: 'Equal input gives byte-identical output; ids carry the prefix.',
  expectedBehavior: 'Re-rendering keeps the hash.',
  code: '  // hashString(renderToSVG(options).svg)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});

import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F26',
  title: 'Deprecation lifecycle with aliases and migration guidance',
  description:
    'Deprecated names keep working, warn once per symbol and can be rewritten with migrateOptions.',
  expectedBehavior:
    'The chart renders the same with the old or new name; migrateOptions returns the rewritten config.',
  code: '  barRadius: 8, // WarBarChart.migrateOptions({ barRadius: 8 })',
  props: {
    barRadius: 8,
    setup(chart: HTMLElement, target: HTMLElement) {
      const out = target.ownerDocument.createElement('pre');
      const ctor = chart.constructor as unknown as {
        migrateOptions: (o: object) => { options: object; changes: string[] };
        deprecations: unknown[];
      };
      out.textContent = JSON.stringify(
        ctor.migrateOptions({ barRadius: 8 }),
        null,
        2,
      );
      target.append(out);
    },
  },
});

import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F25',
  title: 'Stability tags and semantic versioning policy',
  description:
    'The version, the stability of options and the experimental opt-in are readable from the class.',
  expectedBehavior:
    'Experimental options warn once unless experimental is set.',
  code: "  experimental: true, valueAxis: { domainMode: 'locked' }, // WarBarChart.version, WarBarChart.stability",
  props: {
    experimental: true,
    valueAxis: { domainMode: 'locked' },
    setup(chart: HTMLElement, target: HTMLElement) {
      const out = target.ownerDocument.createElement('pre');
      const ctor = chart.constructor as unknown as {
        version: string;
        stability: object;
      };
      out.textContent = `version ${ctor.version}\n${JSON.stringify(ctor.stability, null, 2)}`;
      target.append(out);
    },
  },
});

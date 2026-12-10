import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F23',
  title: 'Serverless, offline and CSP-compliant export guarantee',
  description:
    'exportCapabilities() reports each format and why it may be unavailable.',
  expectedBehavior:
    'Every format is listed with its availability; no network request is made.',
  code: '  // chart.exportCapabilities()',
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 60 },
    ],
    setup(
      chart: HTMLElement & { exportCapabilities: () => object },
      target: HTMLElement,
    ) {
      const out = target.ownerDocument.createElement('pre');
      out.textContent = JSON.stringify(chart.exportCapabilities(), null, 2);
      target.append(out);
    },
  },
});

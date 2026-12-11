import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F25',
  title: 'Effective security configuration report',
  description:
    'getSecurityReport() returns a versioned, serialisable summary of the posture.',
  expectedBehavior:
    'The report shows no unsafe options and networkAccess none.',
  code: '  // chart.getSecurityReport()',
  props: {
    setup(
      chart: HTMLElement & { getSecurityReport: () => object },
      target: HTMLElement,
    ) {
      const out = target.ownerDocument.createElement('pre');
      out.textContent = JSON.stringify(chart.getSecurityReport(), null, 2);
      target.append(out);
    },
  },
});

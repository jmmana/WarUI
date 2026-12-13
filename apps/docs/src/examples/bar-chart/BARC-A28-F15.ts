import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F15',
  title: 'Warning control: handlers, suppression and levels',
  description:
    'The padding warning is suppressed with a reason; the percent conflict still reaches the handler.',
  expectedBehavior:
    'A suppressed code is absent from the log and its reason is listed; warningLevel error would throw in development.',
  code: "  warningLevel: 'warn', suppressWarnings: [{ code: 'BARC-W003', reason: 'Accepted in the design review' }],",
  props: {
    layout: 'percent',
    valueAxis: { max: 50 },
    barPadding: 1.5,
    series: [{ key: 'sales' }, { key: 'costs' }],
    warningLevel: 'warn',
    suppressWarnings: [
      { code: 'BARC-W003', reason: 'Accepted in the design review' },
    ],
    setup(chart: HTMLElement, target: HTMLElement) {
      const out = target.ownerDocument.createElement('pre');
      target.append(out);
      chart.addEventListener('war-warning', (event) => {
        const { code, message } = (
          event as CustomEvent<{ code: string; message: string }>
        ).detail;
        out.textContent += `${code} ${message}\n`;
      });
    },
  },
});

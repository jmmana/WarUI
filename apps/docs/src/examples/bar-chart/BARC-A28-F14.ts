import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F14',
  title: 'Dev-mode configuration conflict warnings',
  description:
    'Percent layout with a fixed maximum and a padding above 1 each produce one warning.',
  expectedBehavior:
    'Each conflict logs one warning naming both options and the one that wins.',
  code: "  layout: 'percent', valueAxis: { max: 50 }, barPadding: 1.5, onWarning: (w) => console.warn(w.code, w.message),",
  props: {
    layout: 'percent',
    valueAxis: { max: 50 },
    barPadding: 1.5,
    series: [{ key: 'sales' }, { key: 'costs' }],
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

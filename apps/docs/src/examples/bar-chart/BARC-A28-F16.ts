import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F16',
  title: 'Deprecation warnings with lifecycle metadata',
  description:
    'barRadius still works as an alias of cornerRadius and warns once with since, removal and the codemod.',
  expectedBehavior:
    'The bars render like cornerRadius 8; one warning states 0.2.0, 1.0.0 and the codemod command.',
  code: '  barRadius: 8, // deprecated, use cornerRadius',
  props: {
    barRadius: 8,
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

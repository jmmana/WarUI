import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F24',
  title: 'Programmatic scale API: get, set, reset and invert',
  description:
    'getValueScale, setValueDomain, resetValueDomain and invertValue drive the axis from code.',
  expectedBehavior:
    'Fix the domain to 0-200 and the bars shrink; reset restores the automatic domain.',
  code: "  chart.setValueDomain('value', [0, 200]); chart.resetValueDomain('value'); chart.invertValue('value', 120);",
  props: {
    grid: true,
    onEvent: 'war-value-domain-change',
    buttons: [
      [
        'Domain 0 to 200',
        (chart: { setValueDomain: (a: string, d: [number, number]) => void }) =>
          chart.setValueDomain('value', [0, 200]),
      ],
      [
        'Reset',
        (chart: { resetValueDomain: (a: string) => void }) =>
          chart.resetValueDomain('value'),
      ],
    ],
  },
});

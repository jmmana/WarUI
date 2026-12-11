import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F24',
  title: 'Animated series type morphing',
  description:
    'Changing series[].type morphs bars into markers (and back), keyed by category.',
  expectedBehavior:
    'Switching type animates each element; interrupting retargets smoothly; reduced motion is instant.',
  code: "  series: [{ key: 'sales', type: 'line' }], animation: { morph: true, duration: 500 }, onEvent: 'war-animation-end'",
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 60 },
      { month: 'Apr', sales: 30 },
    ],
    series: [{ key: 'sales', label: 'Sales', type: 'bar' }],
    animation: { morph: true, duration: 500, easing: 'ease-in-out' },
    onEvent: 'war-animation-end',
    setup(chart: HTMLElement & { series: object[] }, target: HTMLElement) {
      for (const type of ['bar', 'line', 'area', 'scatter']) {
        const button = target.ownerDocument.createElement('button');
        button.textContent = type;
        button.addEventListener(
          'click',
          () => (chart.series = [{ key: 'sales', label: 'Sales', type }]),
        );
        target.append(button);
      }
    },
  },
});

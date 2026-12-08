import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F24',
  title: 'Label events',
  description: 'Value labels can be clicked and follow the hovered bar.',
  expectedBehavior:
    'Hover a bar: its label turns bold. Click a label: the event appears below.',
  code: "  dataLabels: { interactive: true }, onEvent: 'war-label-click',",
  props: {
    dataLabels: { interactive: true },
    onEvent: 'war-label-click',
  },
});

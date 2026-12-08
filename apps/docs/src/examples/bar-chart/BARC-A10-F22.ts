import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F22',
  title: 'Cancelable clicks',
  description: 'preventDefault stops the selection.',
  expectedBehavior: 'Press the button: once locked, clicks select nothing.',
  code: "  selectionMode: 'single', buttons: [['Lock selection', (chart) => chart.addEventListener('war-bar-click', (event) => event.preventDefault())]], onEvent: 'war-selection-change',",
  props: {
    selectionMode: 'single',
    buttons: [
      [
        'Lock selection',
        (chart) =>
          chart.addEventListener('war-bar-click', (event) =>
            event.preventDefault(),
          ),
      ],
    ],
    onEvent: 'war-selection-change',
  },
});

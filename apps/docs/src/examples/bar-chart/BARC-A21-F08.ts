import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F08',
  title: 'Pause and resume',
  description: 'Pause and resume.',
  expectedBehavior: 'Press Pause: data keeps arriving and Resume catches up.',
  code: "  streaming: { source: ticker, maxPoints: 8, pauseButton: true }, onEvent: 'war-resumed',",
  props: {
    streaming: { source: ticker, maxPoints: 8, pauseButton: true },
    onEvent: 'war-resumed',
  },
});

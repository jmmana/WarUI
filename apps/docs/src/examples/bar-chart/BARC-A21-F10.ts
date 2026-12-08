import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F10',
  title: 'Auto-pause on hover',
  description: 'Auto-pause on hover.',
  expectedBehavior: 'Point at the chart to hold it; it resumes after a second.',
  code: "  streaming: { source: ticker, maxPoints: 8, pauseOnHover: true, pauseOnFocus: true, autoResumeDelayMs: 1000 }, onEvent: 'war-paused',",
  props: {
    streaming: {
      source: ticker,
      maxPoints: 8,
      pauseOnHover: true,
      pauseOnFocus: true,
      autoResumeDelayMs: 1000,
    },
    onEvent: 'war-paused',
  },
});

import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F19',
  title: 'Local opt-in performance instrumentation',
  expected:
    'Callback mode fills the metrics with mount and input-to-paint timings and separates library time from consumer handler time.',
  controls: [
    choice('mode', 'instrumentation', 'callback', ['off', 'marks', 'callback']),
    numberControl('rate', 'metricsSampleRate', 1, 0, 1),
    numberControl('slow', 'slow onInput handler (ms)', 0, 0, 50),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.instrumentation = v.mode as typeof e.instrumentation;
    e.metricsSampleRate = Number(v.rate);
    e.addEventListener('valueInput', () => {
      const end = performance.now() + Number(v.slow);
      while (performance.now() < end);
    });
    e.onRenderMetrics = (d) => log(JSON.stringify(d));
  },
});

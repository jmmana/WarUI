import { choice } from '../../lib/element-example.js';
import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F12',
  title: 'Loading placeholders and flash avoidance',
  expected:
    'The spinner appears only after loading-delay, so quick loads show no flash.',
  controls: [
    choice('delay', 'loading-delay (ms)', '300', ['0', '300', '1000']),
  ],
  markup: (v) => item('data', 'Remote data', ` loading-delay="${v.delay}"`),
  setup: (accordion) => {
    accordion.getItems()[0]!.loader = () =>
      new Promise((resolve) => setTimeout(() => resolve('Done.'), 500));
  },
});

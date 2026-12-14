import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F07',
  title: 'Per-item animation overrides',
  expected: 'Each item can set its own duration and easing.',
  controls: [],
  markup: () =>
    `${item('slow', 'Slow (900 ms)', ' duration="900"')}${item('fast', 'Fast (80 ms)', ' duration="80"')}${item('linear', 'Linear 500 ms', ' duration="500" easing="linear"')}`,
});

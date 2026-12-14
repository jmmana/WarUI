import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F03',
  title: 'High-contrast theme and forced-colors support',
  expected:
    'In forced-colors mode every border, indicator and focus ring switches to a system color.',
  controls: [],
  setup: (_accordion, _values, log) => {
    log(`forced-colors: ${matchMedia('(forced-colors: active)').matches}`);
  },
});

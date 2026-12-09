import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F14',
  title: 'Forced-colors mode support',
  expected:
    'In forced-colors mode borders, indicators and focus rings use system colors.',
  controls: [],
  setup: (_accordion, _values, log) => {
    log(
      `forced-colors: ${matchMedia('(forced-colors: active)').matches ? 'active' : 'inactive'}`,
    );
  },
});

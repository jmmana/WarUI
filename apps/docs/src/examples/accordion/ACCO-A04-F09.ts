import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F09',
  title: 'Reduced-motion preference handling',
  expected:
    'When the system asks for reduced motion the transitions are removed and the state change is immediate.',
  controls: [],
  attributes: () => [['duration', '600']],
  setup: (_accordion, _values, log) => {
    log(
      `prefers-reduced-motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce (no transitions)' : 'no preference'}`,
    );
  },
});

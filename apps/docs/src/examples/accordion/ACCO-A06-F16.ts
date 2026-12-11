import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F16',
  title: 'Reduced-motion support',
  expected: 'Transitions and spinners are reduced when the system asks for it.',
  controls: [],
  attributes: () => [['duration', '800']],
  setup: (_accordion, _values, log) => {
    log(
      `prefers-reduced-motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches}`,
    );
  },
});

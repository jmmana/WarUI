import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F03',
  title: 'Configurable easing curves',
  expected: 'The easing attribute accepts any CSS timing function.',
  controls: [
    choice('easing', 'easing', 'ease-in-out', [
      'linear',
      'ease',
      'ease-in-out',
      'cubic-bezier(0.2, 0.8, 0.2, 1)',
    ]),
  ],
  attributes: (v) => [
    ['duration', '500'],
    ['easing', String(v.easing)],
  ],
});

import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F08',
  title: 'Density sizes',
  expected:
    'density compact, comfortable or spacious changes the header and panel padding.',
  controls: [
    choice('density', 'density', 'compact', [
      'compact',
      'comfortable',
      'spacious',
    ]),
  ],
  attributes: (v) => [['density', String(v.density)]],
});

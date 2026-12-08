import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F11',
  title: 'Maximum open items',
  expected:
    'Opening past the limit closes the oldest or newest item, or is blocked.',
  controls: [
    choice('policy', 'overflow-policy', 'close-oldest', [
      'close-oldest',
      'close-newest',
      'block',
    ]),
  ],
  attributes: (v) => [
    ['expand-mode', 'multiple'],
    ['max-expanded', '2'],
    ['overflow-policy', String(v.policy)],
  ],
});

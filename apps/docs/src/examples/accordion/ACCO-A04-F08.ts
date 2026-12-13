import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F08',
  title: 'Disable animations globally and at runtime',
  expected:
    'duration 0 turns animation off, and it can change while the page runs.',
  controls: [check('animate', 'Animate', true)],
  attributes: (v) => [['duration', v.animate ? '400' : '0']],
});

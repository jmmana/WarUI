import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F08',
  title: 'Roving focus mode',
  expected:
    'Tab visits all headers or the last active header; arrows navigate within the accordion.',
  controls: [choice('mode', 'Focus mode', 'all', ['all', 'roving'])],
  attributes: (v) => [['focus-mode', String(v.mode)]],
  setup: (list, _v, _log, button) =>
    button('Focus Warranty', () => list.focusItem('warranty')),
});

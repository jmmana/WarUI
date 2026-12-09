import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F14',
  title: 'Interruptible and reversible transitions',
  expected:
    'Toggling an item in the middle of its transition reverses it from the current height.',
  controls: [],
  attributes: () => [['duration', '1500']],
});

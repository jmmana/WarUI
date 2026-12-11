import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F06',
  title: 'Flush variant',
  expected: 'variant="flush" removes the borders between items.',
  controls: [],
  attributes: () => [['variant', 'flush']],
});

import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F05',
  title: 'Separated cards variant',
  expected: 'variant="separated" renders each item as its own card with a gap.',
  controls: [],
  attributes: () => [['variant', 'separated']],
});

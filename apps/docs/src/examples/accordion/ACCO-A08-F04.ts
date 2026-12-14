import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F04',
  title: 'Bordered variant',
  expected:
    'variant="bordered" draws one rounded border around the whole accordion.',
  controls: [],
  attributes: () => [['variant', 'bordered']],
});

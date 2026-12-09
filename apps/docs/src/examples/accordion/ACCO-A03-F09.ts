import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F09',
  title: 'Disabled items',
  expected: 'Returns is dimmed and cannot be opened or focused.',
  controls: [],
  markup: () => faq({ returns: ' disabled' }),
});

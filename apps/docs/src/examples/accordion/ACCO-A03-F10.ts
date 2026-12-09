import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F10',
  title: 'Read-only items',
  expected: 'Returns stays open and focusable but clicking it does nothing.',
  controls: [],
  markup: () => faq({ returns: ' readonly default-open' }),
});

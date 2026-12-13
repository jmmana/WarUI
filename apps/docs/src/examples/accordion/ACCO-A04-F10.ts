import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F10',
  title: 'No animation on initial render',
  expected:
    'An item that starts open appears open at once; transitions start after the first frame.',
  controls: [],
  attributes: () => [['duration', '800']],
  markup: () => faq({ shipping: ' default-open' }),
});

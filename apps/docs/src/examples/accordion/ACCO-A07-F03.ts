import { choice } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F03',
  title: 'Logical CSS properties and theme tokens',
  expected:
    'Padding and borders use logical properties, so one stylesheet serves both directions.',
  controls: [choice('dir', 'dir', 'rtl', ['ltr', 'rtl'])],
  attributes: (v) => [
    ['dir', String(v.dir)],
    ['variant', 'separated'],
  ],
  markup: () => faq({ shipping: ' accent="info"' }),
});

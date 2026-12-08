import { check } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F01',
  title: 'Declarative markup items',
  expected:
    'Each header toggles its panel; an item with the expanded attribute is open on first paint.',
  controls: [check('first-open', 'First item expanded', true)],
  markup: (v) => faq(v['first-open'] ? { shipping: ' expanded' } : {}),
});

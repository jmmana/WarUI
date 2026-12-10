import { check } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F13',
  title: 'Hidden and conditional items',
  expected:
    'A hidden item leaves the layout and the keyboard order, and returns when shown.',
  controls: [check('show', 'Show Returns', true)],
  markup: (v) => faq(v.show ? {} : { returns: ' hidden' }),
});

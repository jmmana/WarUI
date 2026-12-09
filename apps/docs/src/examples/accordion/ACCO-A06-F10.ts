import { check } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F10',
  title: 'Accessible disabled items',
  expected:
    'A disabled item is skipped by keyboard navigation and exposed as disabled.',
  controls: [check('disabled', 'Disable Returns', true)],
  markup: (v) => faq(v.disabled ? { returns: ' disabled' } : {}),
});

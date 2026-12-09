import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F14',
  title: 'Double-click to toggle',
  expected:
    'A double click toggles the item; Enter and Space on the focused header still work.',
  controls: [],
  markup: () =>
    faq({
      shipping: ' trigger="dblclick"',
      returns: ' trigger="dblclick"',
      warranty: ' trigger="dblclick"',
    }),
});

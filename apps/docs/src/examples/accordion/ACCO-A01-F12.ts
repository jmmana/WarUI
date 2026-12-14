import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F12',
  title: 'Programmatic reorder of items',
  expected:
    'move() puts an item at a new index and fires a cancelable war-reorder event.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    accordion.addEventListener('war-reorder', (event) =>
      log(`reorder ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    button('Move Warranty to first', () => accordion.move('warranty', 0));
    button('Move Shipping to last', () => accordion.move('shipping', 2));
  },
});

import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F14',
  title: 'Reorder event (cancelable)',
  expected:
    'war-reorder fires before a move and cancelling it keeps the order.',
  controls: [check('block', 'Cancel reorders', false)],
  setup: (accordion, values, log, button) => {
    accordion.addEventListener('war-reorder', (event) => {
      log(`reorder ${JSON.stringify((event as CustomEvent).detail)}`);
      if (values.block) event.preventDefault();
    });
    button('Move Warranty first', () => accordion.move('warranty', 0));
  },
});

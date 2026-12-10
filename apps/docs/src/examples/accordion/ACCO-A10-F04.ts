import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F04',
  title: 'Cancelable beforeCollapse guard',
  expected: 'Cancelling war-before-collapse keeps the item open.',
  controls: [check('block', 'Keep Shipping open', true)],
  attributes: () => [['default-expanded', 'shipping']],
  setup: (accordion, values, log) => {
    accordion.addEventListener('war-before-collapse', (event) => {
      if (values.block) {
        event.preventDefault();
        log('collapse cancelled');
      }
    });
  },
});

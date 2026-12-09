import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F03',
  title: 'Cancelable beforeExpand',
  expected: 'Cancelling war-before-expand keeps the item closed.',
  controls: [check('block', 'Block Returns', true)],
  setup: (accordion, values, log) => {
    accordion.addEventListener('war-before-expand', (event) => {
      if (values.block && (event as CustomEvent).detail.value === 'returns') {
        event.preventDefault();
        log('expand of returns cancelled');
      }
    });
  },
});

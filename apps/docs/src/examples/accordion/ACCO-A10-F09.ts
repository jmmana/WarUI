import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F09',
  title: 'focusItem method and focus event',
  expected: 'focusItem moves focus to a header and war-item-focus reports it.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    accordion.addEventListener('war-item-focus', (event) =>
      log(`focus: ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    button('focusItem(warranty)', () => accordion.focusItem('warranty'));
  },
});

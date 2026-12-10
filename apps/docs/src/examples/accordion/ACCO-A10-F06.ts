import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F06',
  title: 'Event source attribution',
  expected: 'The source field tells user, api and mode-change apart.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    accordion.addEventListener('war-item-expand', (event) =>
      log(`opened by ${(event as CustomEvent).detail.source}`),
    );
    button('Open Warranty by API', () => accordion.open('warranty'));
  },
});

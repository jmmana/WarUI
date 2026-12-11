import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F11',
  title: 'Stable part names and class hooks',
  expected:
    'The trigger and panel parts can be styled from outside with ::part().',
  controls: [],
  setup: (accordion, _values, log) => {
    const style = document.createElement('style');
    style.textContent =
      'war-accordion-item::part(trigger) { font-weight: 700; }';
    accordion.append(style);
    log('styled with war-accordion-item::part(trigger)');
  },
});

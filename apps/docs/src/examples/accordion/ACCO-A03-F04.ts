import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F04',
  title: 'Rotating indicator animation',
  expected:
    'The chevron turns when an item opens; reduced motion stops the animation.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    accordion.style.setProperty('--war-accordion-indicator-duration', '600ms');
  },
});

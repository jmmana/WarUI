import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F06',
  title: 'Transition theming via CSS custom properties',
  expected:
    'Setting --war-accordion-duration and --war-accordion-expand-duration themes the transition.',
  controls: [],
  setup: (accordion, _values, log) => {
    accordion.style.setProperty('--war-accordion-duration', '900ms');
    accordion.style.setProperty('--war-accordion-expand-duration', '900ms');
    log('--war-accordion-duration: 900ms set on the accordion');
  },
});

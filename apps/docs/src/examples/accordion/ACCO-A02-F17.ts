import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F17',
  title: 'Cancelable before-change events',
  expected: 'Returns stays closed until the terms are accepted.',
  controls: [check('terms', 'Terms accepted')],
  setup: (accordion, values, log) => {
    accordion.addEventListener('war-before-expand', (event) => {
      const { value } = (event as CustomEvent<{ value: string }>).detail;
      if (value !== 'returns' || values.terms) return;
      event.preventDefault();
      log('war-before-expand cancelled: accept the terms first.');
    });
  },
});

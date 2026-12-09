import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F17',
  title: 'Declarative nested accordions',
  expected: 'An inner accordion works independently inside an outer panel.',
  controls: [],
  markup: () =>
    `<war-accordion-item value="outer" header="Outer" default-open><div slot="panel"><war-accordion-list>${item('one', 'Inner one')}${item('two', 'Inner two')}</war-accordion-list></div></war-accordion-item>`,
});

import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F19',
  title: 'Nested accordions with direction inheritance',
  expected:
    'An inner accordion follows the direction of the outer one unless it sets its own dir.',
  controls: [],
  attributes: () => [['dir', 'rtl']],
  markup: () =>
    `<war-accordion-item value="outer" header="Outer (rtl)" default-open><div slot="panel"><war-accordion-list>${item('inherit', 'Inner inherits rtl')}</war-accordion-list><war-accordion-list dir="ltr">${item('own', 'Inner sets ltr')}</war-accordion-list></div></war-accordion-item>`,
});

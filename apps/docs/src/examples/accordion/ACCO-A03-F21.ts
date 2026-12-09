import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F21',
  title: 'Nested accordion trigger isolation',
  expected: 'Toggling an inner item leaves the outer item as it is.',
  controls: [],
  markup: () =>
    `<war-accordion-item value="outer" header="Outer" default-open><div slot="panel"><war-accordion-list>${item('inner', 'Inner')}</war-accordion-list></div></war-accordion-item>`,
});

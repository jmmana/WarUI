import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F19',
  title: 'Nested accordion transitions',
  expected:
    'An inner accordion animates inside an outer panel that is itself animating.',
  controls: [],
  attributes: () => [['duration', '400']],
  markup: () =>
    `<war-accordion-item value="outer" header="Outer" default-open><div slot="panel"><war-accordion-list duration="400">${item('one', 'Inner one')}${item('two', 'Inner two')}</war-accordion-list></div></war-accordion-item>`,
});

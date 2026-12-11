import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F20',
  title: 'Nested accordion theme and variant inheritance',
  expected:
    'Tokens set on the outer accordion apply to the inner one, and the inner one can override the variant.',
  controls: [],
  attributes: () => [
    ['variant', 'separated'],
    ['density', 'compact'],
  ],
  markup: () =>
    `<war-accordion-item value="outer" header="Outer" default-open><div slot="panel"><war-accordion-list variant="flush">${item('inner', 'Inner (flush)')}</war-accordion-list></div></war-accordion-item>`,
});

import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F05',
  title: 'Custom indicator content',
  expected: 'Content in the indicator slot replaces the built-in chevron.',
  controls: [],
  markup: () =>
    `<war-accordion-item value="a" header="Plus sign"><span slot="indicator">+</span><p slot="panel">Details.</p></war-accordion-item>${item('b', 'Default chevron')}`,
});

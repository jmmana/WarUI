import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F14',
  title: 'Indicator icon styling and placement',
  expected:
    'The indicator can sit at the start or end, or be replaced through the indicator slot.',
  controls: [],
  markup: () =>
    item('a', 'Chevron at start', ' indicator-position="start"') +
    `<war-accordion-item value="b" header="Custom icon"><span slot="indicator">▾</span><p slot="panel">Details.</p></war-accordion-item>`,
});

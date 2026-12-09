import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F13',
  title: 'Scoped token overrides per instance and per item',
  expected: 'Tokens set on one item do not leak to the others.',
  controls: [],
  setup: (accordion) => {
    accordion
      .getItems()[1]!
      .style.setProperty('--war-color-border', 'var(--war-color-danger)');
  },
});

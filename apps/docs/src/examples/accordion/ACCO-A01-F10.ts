import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F10',
  title: 'Keyed item identity',
  expected:
    'Reversing the data keeps the open item open because identity follows the value, not the position.',
  controls: [],
  markup: () => '',
  setup: (accordion, _values, log, button) => {
    const rows = ['alpha', 'beta', 'gamma'].map((value) => ({
      value,
      header: value,
      content: `${value} content`,
      expanded: value === 'beta',
    }));
    accordion.items = rows;
    button('Reverse', () => {
      rows.reverse();
      accordion.items = [...rows];
      void accordion.updateComplete.then(() =>
        log(`open: ${accordion.getExpanded().join(', ')}`),
      );
    });
  },
});

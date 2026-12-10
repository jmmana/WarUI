import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F10',
  title: 'State stability across dynamic items',
  expected:
    'Open items stay open when others are added or removed because state follows the value.',
  controls: [],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () => '',
  setup: (accordion, _values, log, button) => {
    const rows = ['a', 'b', 'c'].map((value) => ({
      value,
      header: value.toUpperCase(),
      content: value,
      expanded: value === 'b',
    }));
    accordion.items = [...rows];
    button('Remove A', () => {
      const at = rows.findIndex((row) => row.value === 'a');
      if (at >= 0) rows.splice(at, 1);
      accordion.items = [...rows];
      void accordion.updateComplete.then(() =>
        log(`open: ${accordion.getExpanded().join(', ')}`),
      );
    });
  },
});

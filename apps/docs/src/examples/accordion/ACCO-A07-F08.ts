import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F08',
  title: 'Runtime locale and direction switching',
  expected: 'Changing dir updates the layout at once and keeps the open items.',
  controls: [],
  attributes: () => [['dir', 'ltr']],
  setup: (accordion, _values, log, button) => {
    button('Toggle dir', () => {
      accordion.dir = accordion.dir === 'rtl' ? 'ltr' : 'rtl';
      log(
        `dir=${accordion.dir}, open: ${accordion.getExpanded().join(', ') || 'none'}`,
      );
    });
  },
});

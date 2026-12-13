import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F11',
  title: 'Independent header actions',
  expected:
    'Edit, Delete and Pin remain keyboard reachable without toggling the panel.',
  controls: [],
  markup: () =>
    faq().replaceAll(
      '<p slot="panel">',
      '<span slot="headerActions"><button>Edit</button><button>Delete</button><label><input type="checkbox">Pin</label></span><p slot="panel">',
    ),
  setup: (accordion, _values, log) => {
    accordion.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (target.closest('[slot="headerActions"]'))
        log(target.textContent || 'Pin changed');
    });
  },
});

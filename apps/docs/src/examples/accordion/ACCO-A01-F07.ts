import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F07',
  title: 'Empty state',
  expected:
    'The empty message shows while there are no items and disappears when one exists.',
  controls: [check('custom', 'Custom empty slot')],
  markup: (v) => (v.custom ? '<p slot="empty">Nothing here yet.</p>' : ''),
  setup: (accordion, _values, log, button) => {
    button('Add item', () => {
      accordion.items = [
        ...(accordion.items ?? []),
        { header: 'New', content: 'Added.' },
      ];
    });
    button('Clear', () => {
      accordion.items = [];
    });
    button('isEmpty()', () => log(String(accordion.isEmpty())));
  },
});

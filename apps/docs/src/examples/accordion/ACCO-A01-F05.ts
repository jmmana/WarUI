import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F05',
  title: 'Header badge slot',
  expected:
    'A badge in the header slot shows next to the title and the item still toggles from its header.',
  controls: [],
  markup: () =>
    `<war-accordion-item value="inbox" header="Inbox" default-open><span slot="badge">3 new</span><p slot="panel">Messages.</p></war-accordion-item>${item('sent', 'Sent')}`,
});

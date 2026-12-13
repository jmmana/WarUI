import { createAccordionEventLog } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F07',
  title: 'Typed events with live event log',
  expected:
    'Each interaction adds log entries in firing order with the previous and next value and the source. Filtering, pausing and clearing work on the live log.',
  controls: [
    choice('filter', 'filter', '', ['', 'value-change', 'item-expand', 'item-collapse', 'expand-end']),
    check('paused', 'pause logging', false),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = ['Shipping', 'Returns', 'Warranty', 'Payments'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    const events = createAccordionEventLog(accordion);
    events.paused = Boolean(values.paused);
    const show = () =>
      log(
        events
          .entries(String(values.filter) || undefined)
          .slice(-8)
          .map((e) => `${e.order}. ${e.name} ${JSON.stringify(e.detail)}`)
          .join('\n') || 'no events yet',
      );
    accordion.addEventListener('war-value-change', () => setTimeout(show, 0));
    button('Clear log', () => {
      events.clear();
      show();
    });
    show();
  },
});

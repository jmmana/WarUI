import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F17',
  title: 'Subscription styles',
  expected:
    'on, once and off subscribe by short name; plain addEventListener works too.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    const handler = (event: CustomEvent) => log(`on: ${event.detail.value}`);
    accordion.on('item-expand', handler);
    accordion.once('item-expand', () => log('once: first expand only'));
    button('off()', () => {
      accordion.off('item-expand', handler);
      log('on handler removed');
    });
  },
});

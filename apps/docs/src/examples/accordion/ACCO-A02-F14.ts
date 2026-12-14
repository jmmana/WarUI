import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F14',
  title: 'Two-way hash synchronisation and history',
  expected:
    'Toggling updates the hash with a history entry; Back and Forward restore the earlier state.',
  controls: [],
  attributes: () => [['hash-sync', true]],
  setup: (accordion, _values, log) => {
    accordion.addEventListener('war-item-expand', () =>
      log(`hash: ${location.hash}`),
    );
  },
});

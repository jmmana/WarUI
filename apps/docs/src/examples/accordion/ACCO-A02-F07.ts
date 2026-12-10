import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F07',
  title: 'Granular events with change source',
  expected:
    'Each item reports war-item-expand or war-item-collapse with the source: user, api or mode-change.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    for (const name of ['item-expand', 'item-collapse'])
      accordion.addEventListener(`war-${name}`, (event) => {
        const { value, source } = (event as CustomEvent).detail;
        log(`${name} ${value} (${source})`);
      });
    button('Open Returns by API', () => accordion.open('returns'));
  },
});

import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F15',
  title: 'Error event and error codes',
  expected:
    'war-error carries a code: item-not-found, blocked-by-limit, not-collapsible or guard-failed.',
  controls: [],
  attributes: () => [['collapsible', 'false']],
  setup: (accordion, _values, log, button) => {
    accordion.addEventListener('war-error', (event) =>
      log(`error ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    button('open(missing)', () => accordion.open('missing'));
    button('close the only open item', () =>
      accordion.close(accordion.getExpanded()[0] ?? ''),
    );
  },
});

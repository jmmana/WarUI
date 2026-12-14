import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F13',
  title: 'URL-hash deep linking on load',
  expected: 'With hash-sync the item named in the URL hash opens on load.',
  controls: [],
  attributes: () => [['hash-sync', true]],
  setup: (accordion, _values, log) => {
    log(
      `location.hash is "${location.hash}"; open: ${accordion.getExpanded().join(', ') || 'none'}`,
    );
  },
});

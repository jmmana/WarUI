import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  queryButtons,
  reportFilter,
  searchFaq,
} from '../../lib/accordion-search-example.js';

export default accordionExample({
  id: 'ACCO-A09-F07',
  title: 'Match navigation',
  expected:
    'Next and previous step through the marks, opening the item that holds each one.',
  controls: [check('wrap', 'Wrap around', true)],
  attributes: () => [
    ['searchable', true],
    ['search-scope', 'both'],
    ['highlight-matches', true],
    ['match-navigation', true],
    ['expand-mode', 'multiple'],
    ['search-query', 'data'],
  ],
  markup: () => searchFaq(8),
  setup: (accordion, values, log) => {
    accordion.wrapMatches = values.wrap === true;
    accordion.addEventListener('war-active-match-change', (event) => {
      const { index, total, value } = (event as CustomEvent).detail;
      log(`match ${index + 1} of ${total} in ${value}`);
    });
  },
});

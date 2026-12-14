import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  queryButtons,
  reportFilter,
  searchFaq,
} from '../../lib/accordion-search-example.js';

export default accordionExample({
  id: 'ACCO-A09-F06',
  title: 'Result count and empty state',
  expected:
    'The summary shows visible items and matches; no results shows a message with a clear action.',
  controls: [
    check('announce', 'Announce results', true),
    {
      name: 'empty',
      label: 'No results text',
      type: 'text',
      default: 'Nothing matches your search',
    },
  ],
  attributes: (v) => [
    ['searchable', true],
    ['search-scope', 'both'],
    ['highlight-matches', true],
    ['no-results-text', String(v.empty)],
    ...(v.announce ? ([['announce-results', true]] as const) : []),
  ],
  markup: () => searchFaq(8),
  setup: (accordion, _v, log, button) => {
    accordion.resultSummaryTemplate = ({ visible, total, matches }) =>
      `${visible} of ${total} items, ${matches} matches`;
    reportFilter(accordion, log);
    queryButtons(accordion, button, ['data', 'zzz']);
  },
});

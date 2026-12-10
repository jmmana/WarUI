import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  queryButtons,
  reportFilter,
  searchFaq,
} from '../../lib/accordion-search-example.js';

export default accordionExample({
  id: 'ACCO-A09-F02',
  title: 'Search scope: headers, content or both',
  expected:
    'Switching the scope re-runs the query; content scope finds text in collapsed panels.',
  controls: [choice('scope', 'Scope', 'header', ['header', 'content', 'both'])],
  attributes: (v) => [
    ['searchable', true],
    ['search-scope', String(v.scope)],
    ['search-query', 'invoice PDF'],
  ],
  markup: () => searchFaq(8),
  setup: (accordion, _v, log) => reportFilter(accordion, log),
});

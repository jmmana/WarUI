import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  queryButtons,
  reportFilter,
  searchFaq,
} from '../../lib/accordion-search-example.js';

export default accordionExample({
  id: 'ACCO-A09-F01',
  title: 'Header text filter',
  expected:
    'Typing filters items live and case-insensitively by header; clearing restores every item.',
  controls: [
    check('searchable', 'Searchable', true),
    {
      name: 'placeholder',
      label: 'Placeholder',
      type: 'text',
      default: 'Search questions',
    },
  ],
  attributes: (v) => [
    ...(v.searchable ? ([['searchable', true]] as const) : []),
    ['search-placeholder', String(v.placeholder)],
    ['expand-mode', 'multiple'],
  ],
  markup: () => searchFaq(8),
  setup: (accordion, _v, log, button) => {
    reportFilter(accordion, log);
    queryButtons(accordion, button, ['refund', 'shipping', 'zzz']);
  },
});

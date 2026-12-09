import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  queryButtons,
  reportFilter,
  searchFaq,
} from '../../lib/accordion-search-example.js';

export default accordionExample({
  id: 'ACCO-A09-F03',
  title: 'Match highlighting',
  expected:
    'Every occurrence is wrapped in a mark element; clearing removes the marks and keeps the markup.',
  controls: [
    check('highlight', 'Highlight matches', true),
    {
      name: 'class',
      label: 'Highlight class',
      type: 'text',
      default: 'war-accordion-match',
    },
  ],
  attributes: (v) => [
    ['searchable', true],
    ['search-scope', 'both'],
    ['search-query', 'warranty'],
    ['expand-mode', 'multiple'],
    ['auto-expand-matches', 'all'],
    ['highlight-class', String(v.class)],
    ...(v.highlight ? ([['highlight-matches', true]] as const) : []),
  ],
  markup: () => searchFaq(8),
  setup: (accordion, _v, log) => {
    reportFilter(accordion, log);
  },
});

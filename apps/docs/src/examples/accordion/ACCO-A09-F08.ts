import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  queryButtons,
  reportFilter,
  searchFaq,
} from '../../lib/accordion-search-example.js';

export default accordionExample({
  id: 'ACCO-A09-F08',
  title: 'Custom filter predicate',
  expected:
    'A predicate over item data narrows the list alone or combined with the query.',
  controls: [
    choice('tag', 'Tag', 'any', ['any', 'billing', 'support', 'security']),
    choice('combine', 'Combine with query', 'and', ['and', 'or']),
  ],
  attributes: (v) => [
    ['searchable', true],
    ['filter-combine', String(v.combine)],
  ],
  markup: () => searchFaq(8),
  setup: (accordion, v, log, button) => {
    const tags: Record<string, string> = {
      'item-1': 'billing',
      'item-2': 'support',
      'item-3': 'support',
      'item-4': 'billing',
      'item-6': 'security',
      'item-8': 'security',
    };
    accordion.filterPredicate = (item) =>
      v.tag === 'any' || tags[item.value] === v.tag;
    reportFilter(accordion, log);
    button('refreshFilter()', () => accordion.refreshFilter());
    queryButtons(accordion, button, ['refund', 'data']);
  },
});

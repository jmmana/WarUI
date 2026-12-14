import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

const categories = ['Account', 'Privacy', 'Notifications'];

export default accordionExample({
  id: 'ACCO-A09-F10',
  title: 'Search across sections',
  expected:
    'Typing a query hides sections with zero visible items. A collapsed section with matches opens and shows its match count. Clearing the query restores collapse states.',
  controls: [
    check('hide', 'hideEmptySections', true),
    check('auto', 'autoExpandSections', true),
    check('count', 'sectionMatchCount', true),
    check('restore', 'restoreSectionsOnClear', true),
  ],
  attributes: () => [['searchable', true]],
  markup: () => '',
  setup(accordion, values) {
    accordion.items = Array.from({ length: 9 }, (_, i) => ({
      value: `item-${i}`,
      header: `${categories[i % 3]} setting ${i + 1}`,
      content: i % 2 ? 'Email options' : 'General options',
      category: categories[i % 3],
    }));
    accordion.groupField = 'category';
    accordion.groups = categories.map((id) => ({ id }));
    accordion.sectionCollapsible = true;
    accordion.collapsedSections = ['Notifications'];
    accordion.searchScope = 'both';
    accordion.hideEmptySections = Boolean(values.hide);
    accordion.autoExpandSections = Boolean(values.auto);
    accordion.sectionMatchCount = Boolean(values.count);
    accordion.restoreSectionsOnClear = Boolean(values.restore);
  },
});

import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

const categories = ['Account', 'Privacy', 'Notifications'];

export default accordionExample({
  id: 'ACCO-A09-F09',
  title: 'Item grouping and sections',
  expected:
    'Items render under section headings. Collapsing a section hides its items but keeps their expansion states. "none" renders the flat list.',
  controls: [
    choice('mode', 'Grouping mode', 'groupBy', ['none', 'groups', 'groupBy']),
    check('collapsible', 'sectionCollapsible', true),
    choice('order', 'groupOrder', 'config', ['config', 'alphabetical']),
    check('counts', 'Show item counts', true),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = Array.from({ length: 9 }, (_, i) => ({
      value: `item-${i}`,
      header: `Setting ${i + 1}`,
      content: 'Details',
      category: categories[i % 3],
    }));
    if (values.mode === 'groups') {
      accordion.groupField = 'category';
      accordion.groups = categories.map((id) => ({ id }));
    }
    if (values.mode === 'groupBy')
      accordion.groupBy = (entry) => String(entry.category);
    accordion.groupOrder =
      values.order === 'alphabetical' ? 'alphabetical' : 'config';
    accordion.sectionCollapsible = Boolean(values.collapsible);
    accordion.showSectionCounts = Boolean(values.counts);
    accordion.addEventListener('war-section-toggle', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});

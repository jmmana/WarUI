import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

const categories = ['Account', 'Privacy', 'Notifications'];

export default accordionExample({
  id: 'ACCO-A09-F18',
  title: 'Tri-state section selection',
  expected:
    'Section checkboxes show checked, unchecked or indeterminate. Clicking an indeterminate section checkbox selects all its selectable items.',
  controls: [check('sections', 'sectionSelection', true)],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = Array.from({ length: 9 }, (_, i) => ({
      value: `s${i + 1}`,
      header: `Setting ${i + 1}`,
      content: 'Details',
      category: categories[i % 3],
      selectable: i !== 4,
    }));
    accordion.groupField = 'category';
    accordion.groups = categories.map((id) => ({ id }));
    accordion.selectionMode = 'multiple';
    accordion.sectionSelection = Boolean(values.sections);
    accordion.addEventListener('war-selection-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.selectedIds)),
    );
    button('Select all', () => accordion.selectAll());
    button('Clear', () => accordion.clearSelection());
  },
});

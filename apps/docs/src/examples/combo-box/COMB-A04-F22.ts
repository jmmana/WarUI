import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { skus } from '../../lib/combo-data.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A04-F22',
  'Virtualized Rich Lists with Templates and Sticky Groups',
  'Grouping, sticky headers, templates and checkboxes stay correct with 100,000 options because only the visible rows are in the DOM.',
  [
    ['virtual-scroll', true],
    ['multiple', true],
    ['checkboxes', true],
    ['sticky-groups', true],
    ['text-field', 'name'],
  ],
  {
    options: skus(100_000),
    controls: [check('sticky', 'Sticky headers', true)],
    setup: (box, values) => {
      box.groupBy = 'brand';
      box.stickyGroups = values.sticky === true;
      box.itemTemplate = (item) => (item as { name: string }).name;
    },
    actions: [
      ['Jump to a random option', (box) => box.scrollToIndex(61_234)],
      ['Count DOM rows', (box) => ({ rendered: box.renderedRows })],
    ],
  },
);

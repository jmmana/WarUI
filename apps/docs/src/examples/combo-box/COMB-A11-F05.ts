import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { skus } from '../../lib/combo-data.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A11-F05',
  'Virtualized Grouped Options with Sticky Headers',
  'Group headers are virtual rows too: 80,000 products in 40 categories stay bounded, the first visible group is pinned, and filtering drops empty groups.',
  [
    ['virtual-scroll', true],
    ['sticky-groups', true],
    ['group-header-height', '32'],
    ['text-field', 'name'],
  ],
  {
    options: skus(80_000, 2000),
    controls: [check('sticky', 'Sticky headers', true)],
    setup: (box, values) => {
      box.groupBy = 'brand';
      box.stickyGroups = values.sticky === true;
    },
    actions: [['Count DOM rows', (box) => ({ rendered: box.renderedRows })]],
  },
);

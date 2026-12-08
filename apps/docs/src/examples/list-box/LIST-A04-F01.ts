import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F01',
  'Drag and drop reordering',
  'Drag options by the handle; the new order is reported.',
  {
    attributes: [
      ['label', 'Drag to reorder'],
      ['reorderable', true],
      ['drag-handle', true],
    ],
  },
);

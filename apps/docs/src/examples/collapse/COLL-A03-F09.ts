import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F09',
  'Reorder panels',
  'Use drag or the named Move up and Move down buttons.',
  {
    name: 'reorder',
    label: 'Enable reordering',
    type: 'checkbox',
    default: true,
  },
  (group, value) => {
    group.reorderable = value === true;
  },
);

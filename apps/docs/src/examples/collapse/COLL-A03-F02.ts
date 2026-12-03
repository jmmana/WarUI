import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F02',
  'Multiple-open mode',
  'Open several panels up to the selected cap.',
  {
    name: 'cap',
    label: 'Maximum open',
    type: 'number',
    default: 2,
    min: 1,
    max: 3,
  },
  (group, value) => {
    group.mode = 'multiple';
    group.maxOpen = Number(value);
  },
);

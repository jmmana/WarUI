import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F09',
  'Open on hover',
  'Hover to open or leave to close. The trigger remains available by keyboard or touch.',
  {
    name: 'enter-delay',
    label: 'Hover delay in milliseconds',
    type: 'number',
    default: 100,
    min: 0,
    max: 1000,
  },
  { trigger: 'hover' },
);

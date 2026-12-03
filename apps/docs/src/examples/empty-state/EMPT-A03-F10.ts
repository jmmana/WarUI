import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A03-F10',
  'Retry countdown',
  'Change the countdown or activate Retry to request it immediately.',
  {
    name: 'retry-in',
    label: 'Millisecond delay',
    type: 'number',
    default: 3000,
    min: 0,
    max: 10000,
  },
  { type: 'error' },
);
